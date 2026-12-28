import {db,env,json,digest,audioSignature} from '../_shared/core.ts';
import {validate,normalizePhone} from '../../../js/validation.js';
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin');const allowed=env('ALLOWED_ORIGIN').split(',').map(x=>x.trim());const cors={'Access-Control-Allow-Origin':origin&&allowed.includes(origin)?origin:allowed[0]||'','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin'};
 if(origin&&!allowed.includes(origin))return json({error:'Origin not allowed.'},403,cors);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});if(req.method!=='POST')return json({error:'Method not allowed.'},405,cors);
 try{
 if(!env('RATE_LIMIT_SALT'))return json({error:'Service configuration incomplete.'},503,cors);
 const client=db();const address=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
 const {data:permitted,error:rateError}=await client.rpc('take_rate_limit',{p_key:await digest(env('RATE_LIMIT_SALT')+address)});if(rateError)throw rateError;if(!permitted)return json({error:'Too many enquiries. Please try again later.'},429,cors);
 // Bound actual bytes even when Content-Length is absent or untrusted.
 const reader=req.body?.getReader();if(!reader)return json({error:'Missing request body.'},400,cors);const chunks:Uint8Array[]=[];let total=0;
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>9*1024*1024){await reader.cancel();return json({error:'Upload exceeds 8 MB audio limit.'},413,cors);}chunks.push(value);}
 const body=new Uint8Array(total);let offset=0;for(const chunk of chunks){body.set(chunk,offset);offset+=chunk.length;}
 const form=await new Request(req.url,{method:'POST',headers:{'Content-Type':req.headers.get('content-type')||''},body}).formData();
 const raw=JSON.parse(String(form.get('data')||'{}'));if(raw.website)return json({error:'Invalid submission.'},400,cors);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw.idempotency_key||''))return json({error:'Invalid submission identifier.'},400,cors);
 for(const k of ['full_name','phone_number','city','village','requirement_text','additional_requirements'])if(raw[k]!==undefined&&typeof raw[k]!=='string')return json({error:'Invalid field type.'},400,cors);
 const audio=form.get('audio');const file=audio instanceof File?audio:null;const errors=validate(raw,file);if(errors.length)return json({error:errors.join(' ')},400,cors);
 let bytes:ArrayBuffer|null=null;const mime=file?.type.split(';')[0]||null;
 if(raw.requirement_type==='voice'){bytes=await file!.arrayBuffer();if(!audioSignature(new Uint8Array(bytes),mime!))return json({error:'Invalid audio file contents.'},400,cors);
 if(!env('AUDIO_INSPECTOR_URL')||!env('AUDIO_CONVERTER_TOKEN'))return json({error:'Secure voice validation is not configured. Please use Type Message for now.'},503,cors);
 const inspection=await fetch(env('AUDIO_INSPECTOR_URL'),{method:'POST',headers:{Authorization:`Bearer ${env('AUDIO_CONVERTER_TOKEN')}`,'Content-Type':mime!},body:bytes,signal:AbortSignal.timeout(20000)});
 if(!inspection.ok)return json({error:'Audio could not be validated. Please choose a playable recording under two minutes.'},400,cors);
 const metadata=await inspection.json();if(!Number.isFinite(metadata.duration)||metadata.duration<=0||metadata.duration>120)return json({error:'Audio must be at most two minutes.'},400,cors);raw.voice_duration_seconds=Math.ceil(metadata.duration);}
 const row={full_name:raw.full_name.trim(),age:+raw.age,phone_number:normalizePhone(raw.phone_number),city:raw.city.trim(),village:raw.village?.trim()||null,requirement_type:raw.requirement_type,requirement_text:raw.requirement_type==='text'?raw.requirement_text.trim():null,additional_requirements:raw.additional_requirements?.trim()||null,consent_given:true,voice_duration_seconds:raw.requirement_type==='voice'?+raw.voice_duration_seconds:null,voice_mime_type:raw.requirement_type==='voice'?mime:null};
 const hash=await digest(JSON.stringify(row)+(bytes?await digest(bytes):''));const {data:existing,error:lookupError}=await client.from('enquiries').select('enquiry_reference,whatsapp_status,request_hash').eq('idempotency_key',raw.idempotency_key).maybeSingle();if(lookupError)throw lookupError;
 if(existing)return existing.request_hash===hash?json({enquiry_reference:existing.enquiry_reference,whatsapp_status:existing.whatsapp_status},200,cors):json({error:'Submission changed. Reload before sending a new enquiry.'},409,cors);
 const id=crypto.randomUUID();const path=bytes?`${id}/recording`:null;
 if(bytes){const {error}=await client.storage.from('enquiry-voice-recordings').upload(path!,bytes,{contentType:mime!,upsert:false});if(error)return json({error:'Audio upload failed. Your enquiry was not saved; please retry.'},503,cors);}
 const configured=env('WHATSAPP_ACCESS_TOKEN')&&env('OWNER_WHATSAPP_NUMBER')&&env('WHATSAPP_PHONE_NUMBER_ID')&&env('OWNER_OPT_IN_CONFIRMED')==='true'&&env('WHATSAPP_GRAPH_VERSION');
 const {data:saved,error}=await client.from('enquiries').insert({...row,id,idempotency_key:raw.idempotency_key,request_hash:hash,voice_storage_path:path,whatsapp_status:configured?'pending':'not_configured'}).select('enquiry_reference,whatsapp_status').single();
 if(error){if(path)await client.storage.from('enquiry-voice-recordings').remove([path]);if(error.code==='23505'){const {data:duplicate}=await client.from('enquiries').select('enquiry_reference,whatsapp_status,request_hash').eq('idempotency_key',raw.idempotency_key).single();if(duplicate?.request_hash===hash)return json({enquiry_reference:duplicate.enquiry_reference,whatsapp_status:duplicate.whatsapp_status},200,cors);}throw error;}
 return json(saved,201,cors);
 }catch{return json({error:'Unable to save your enquiry. Please retry; do not include sensitive information in support requests.'},503,cors);}
});
