import {allowedMime} from './validation.js';
export class VoiceRecorder {
 constructor(onChange){this.onChange=onChange;this.blob=null;this.duration=0;this.url=null;this.busy=false;this.recording=false;this.generation=0;}
 async start(){if(this.busy||this.recording)return;this.busy=true;const generation=++this.generation;
 try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Recording is unavailable. Upload audio or type your message.');
 const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}this.stream=stream;
 const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));
 this.recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);this.chunks=[];this.blob=null;this.duration=0;
 this.recorder.ondataavailable=e=>{if(e.data.size)this.chunks.push(e.data)};
 this.recorder.onerror=()=>{this.stop();this.onChange('Recording interrupted. Please record again.');};
 this.recorder.onstop=()=>{this.cleanup();if(generation!==this.generation)return;this.blob=new Blob(this.chunks,{type:this.recorder.mimeType});this.duration=Math.min(120,Math.max(1,Math.ceil((performance.now()-this.started)/1000)));if(!this.blob.size){this.blob=null;this.onChange('Empty recording. Please try again.');}else this.preview();};
 stream.getAudioTracks().forEach(t=>t.onended=()=>{if(this.recording)this.stop()});this.started=performance.now();this.recorder.start(250);this.recording=true;
 this.interval=setInterval(()=>{this.duration=Math.min(120,Math.floor((performance.now()-this.started)/1000));this.onChange('Recording… tap to stop');if(this.duration>=120){this.stop();}},250);this.onChange('Recording… tap to stop');
 }catch(e){this.cleanup();this.onChange(e.name==='NotAllowedError'?'Microphone permission denied. Upload audio or type your message.':e.name==='NotFoundError'?'No microphone found. Upload audio or type your message.':e.message);}finally{this.busy=false;}}
 stop(){if(this.busy)++this.generation;if(this.recorder?.state==='recording')this.recorder.stop();this.recording=false;this.cleanup();}
 cleanup(){clearInterval(this.interval);this.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});this.stream=null;this.recording=false;}
 clear(){++this.generation;this.stop();this.blob=null;this.duration=0;if(this.url)URL.revokeObjectURL(this.url);this.url=null;this.onChange('Tap to record · మాట్లాడండి');}
 preview(){if(this.url)URL.revokeObjectURL(this.url);this.url=URL.createObjectURL(this.blob);this.onChange(this.duration>=120?'Maximum duration reached. Recording ready. Listen before submitting.':'Recording ready. Listen before submitting.');}
 async upload(file){this.clear();if(!file)return;if(file.size>8*1024*1024||!file.size||!allowedMime(file.type))throw Error('Select a supported audio file under 8 MB.');const url=URL.createObjectURL(file);try{const duration=await new Promise((resolve,reject)=>{const a=new Audio();const timeout=setTimeout(()=>{a.src='';reject(Error('Cannot read audio duration. Please record or choose another file.'));},10000);a.onloadedmetadata=()=>{clearTimeout(timeout);resolve(a.duration);a.src='';};a.onerror=()=>{clearTimeout(timeout);reject(Error('This audio cannot be played.'));};a.src=url;});if(!Number.isFinite(duration)||duration<=0||duration>120)throw Error('Audio must be no longer than two minutes.');this.blob=file;this.duration=Math.ceil(duration);this.preview();}finally{URL.revokeObjectURL(url);}}
}
