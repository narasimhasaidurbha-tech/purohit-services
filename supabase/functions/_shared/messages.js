export function formatNotification(e){const when=new Date(e.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'});return `🙏 NEW PUROHIT SERVICE ENQUIRY

Enquiry ID: ${e.enquiry_reference}

Name: ${e.full_name}

Age: ${e.age}

Mobile Number: ${e.phone_number}

City: ${e.city}

Village: ${e.village||'Not Provided'}

Requirement Type: ${e.requirement_type==='text'?'Text Message':'Voice Message'}

${e.requirement_type==='text'?'Requirement:\n'+e.requirement_text:'Voice Duration: '+e.voice_duration_seconds+' seconds'}

Additional Requirements:
${e.additional_requirements||'None'}

Received On: ${when} IST

${e.requirement_type==='text'?'Please contact the customer regarding the enquiry.':'Customer voice recording is attached or available through the authorized recording link.'}`;}
