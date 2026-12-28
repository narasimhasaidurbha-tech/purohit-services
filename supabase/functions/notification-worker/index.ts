import {db,env,json} from '../_shared/core.ts';import {formatNotification} from '../_shared/messages.js';
Deno.serve(async(req:Request)=>{
 if(req.method!=='POST'||!env('WORKER_SECRET')||req.headers.get('Authorization')!==`Bearer ${env('WORKER_SECRET')}`)return json({error:'Unauthorized'},401);
 const client=db();const base=`https://graph.facebook.com/${env('WHATSAPP_GRAPH_VERSION')}/${env('WHATSAPP_PHONE_NUMBER_ID')}`;
 const headers={Authorization:`Bearer ${env('WHATSAPP_ACCESS_TOKEN')}`};
 async function send(payload:unknown){const r=await fetch(base+'/messages',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to:env('OWNER_WHATSAPP_NUMBER').replace('+',''),...payload as object}),signal:AbortSignal.timeout(20000)});const v=await r.json();if(!r.ok||!v.messages?.[0]?.id)throw Error('Meta rejected message');return v.messages[0].id;}
 const {data:rows,error}=await client.rpc('claim_notifications');if(error)return json({error:'Unable to claim work'},503);
 let processed=0;for(const e of rows||[]){try{
 if(!env('WHATSAPP_ACCESS_TOKEN')||!env('OWNER_WHATSAPP_NUMBER')||env('OWNER_OPT_IN_CONFIRMED')!=='true'){await client.from('enquiries').update({whatsapp_status:'not_configured',locked_until:null}).eq('id',e.id);continue;}
 const {data:parts}=await client.from('notification_parts').select('*').eq('enquiry_id',e.id);const done=(part:string)=>parts?.some((p:{part:string,status:string})=>p.part===part&&['sent','delivered'].includes(p.status));
 // Free-form messages are sent only in an explicitly verified current owner messaging window.
 const windowRemaining=Date.parse(env('OWNER_WINDOW_EXPIRES_AT'))-Date.now();const inWindow=windowRemaining>0&&windowRemaining<=86400000;
 if(!inWindow&&!env('WHATSAPP_TEMPLATE_NAME'))throw Error('Approved template required');
 let link='';if(e.voice_storage_path&&!inWindow){const {data,error}=await client.storage.from('enquiry-voice-recordings').createSignedUrl(e.voice_storage_path,900);if(error)throw error;link=data.signedUrl;}
 const full=formatNotification(e);
 const chunks=Array.from(full).reduce((parts:string[],char:string)=>{if(!parts.length||parts[parts.length-1].length>=2800)parts.push('');parts[parts.length-1]+=char;return parts;},[]);
 if(link)chunks.push('Private recording (expires in 15 minutes): '+link);
 for(let i=0;i<chunks.length;i++){const part='text_'+i;if(done(part))continue;
 const payload=inWindow?{type:'text',text:{body:chunks[i]}}:{type:'template',template:{name:env('WHATSAPP_TEMPLATE_NAME'),language:{code:env('WHATSAPP_TEMPLATE_LANGUAGE')||'en'},components:[{type:'body',parameters:[{type:'text',text:e.enquiry_reference+' ('+(i+1)+'/'+chunks.length+')'},{type:'text',text:chunks[i].replace(/\s+/g,' ')}]}]}};
 const messageId=await send(payload);const {error}=await client.from('notification_parts').upsert({enquiry_id:e.id,part,status:'sent',message_id:messageId});if(error)throw error;if(i===0)await client.from('enquiries').update({whatsapp_message_id:messageId}).eq('id',e.id);
 }
 if(e.voice_storage_path&&inWindow&&!done('audio')){
 const {data:audio,error}=await client.storage.from('enquiry-voice-recordings').download(e.voice_storage_path);if(error)throw error;let blob=audio;let mime=e.voice_mime_type;
 if(!['audio/aac','audio/mp4','audio/mpeg','audio/ogg'].includes(mime)||mime==='audio/ogg'){
 // Ogg requires Opus; conversion is required unless codec has been independently verified.
 if(!env('AUDIO_CONVERTER_URL'))throw Error('Real audio converter required');const conversion=await fetch(env('AUDIO_CONVERTER_URL'),{method:'POST',headers:{Authorization:`Bearer ${env('AUDIO_CONVERTER_TOKEN')}`,'Content-Type':mime},body:audio,signal:AbortSignal.timeout(30000)});if(!conversion.ok||conversion.headers.get('Content-Type')?.split(';')[0]!=='audio/mpeg')throw Error('Conversion failed');blob=await conversion.blob();mime='audio/mpeg';}
 if(blob.size>16*1024*1024)throw Error('Converted audio oversized');const form=new FormData();form.set('messaging_product','whatsapp');form.set('type',mime);form.set('file',blob,mime==='audio/mpeg'?'recording.mp3':mime==='audio/mp4'?'recording.m4a':mime==='audio/aac'?'recording.aac':'recording.ogg');const upload=await fetch(base+'/media',{method:'POST',headers,body:form,signal:AbortSignal.timeout(30000)});const media=await upload.json();if(!upload.ok||!media.id)throw Error('Meta audio upload failed');const messageId=await send({type:'audio',audio:{id:media.id}});const {error:partError}=await client.from('notification_parts').upsert({enquiry_id:e.id,part:'audio',status:'sent',message_id:messageId});if(partError)throw partError;
 }else if(e.voice_storage_path&&!inWindow){await client.from('notification_parts').upsert({enquiry_id:e.id,part:'audio',status:'skipped'});}
 const {data:current}=await client.from('notification_parts').select('status').eq('enquiry_id',e.id);const delivered=current?.filter((p:{status:string})=>p.status!=='skipped').every((p:{status:string})=>p.status==='delivered');await client.from('enquiries').update({whatsapp_status:delivered?'delivered':'sent',locked_until:null}).eq('id',e.id);processed++;
 }catch{await client.from('enquiries').update({whatsapp_status:'failed',locked_until:null,next_attempt_at:new Date(Date.now()+Math.min(3600,60*2**e.notification_attempts)*1000).toISOString()}).eq('id',e.id);}}
 return json({processed});
});
