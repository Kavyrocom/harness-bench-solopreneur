const form=document.querySelector('#contact-form');
const status=document.querySelector('#form-status');
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const button=form.querySelector('button');
 for(const field of form.querySelectorAll('input,textarea'))field.removeAttribute('aria-invalid');
 for(const error of form.querySelectorAll('.field-error'))error.textContent='';
 const values=Object.fromEntries(new FormData(form));values.consentement=form.elements.consentement.checked;
 button.disabled=true;button.textContent='Enregistrement en cours…';status.textContent='';status.className='form-status';
 try{
  const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});
  const data=await response.json();
  if(!response.ok){for(const [key,message] of Object.entries(data.errors||{})){const field=form.elements[key];if(field){field.setAttribute('aria-invalid','true');document.getElementById(key+'-error').textContent=message;}}throw new Error(data.error||'L’enregistrement a échoué. Réessaie.');}
  form.reset();status.classList.add('success');status.textContent='Merci ! Ta demande a bien été enregistrée sur cette machine. Aucun email n’a été envoyé.';
 }catch(error){status.classList.add('error');status.textContent=error instanceof TypeError?'Connexion au serveur impossible. Tes informations sont conservées dans le formulaire : réessaie.':error.message;}
 finally{button.disabled=false;button.innerHTML='Envoyer ma demande <span aria-hidden="true">↗</span>';status.focus();}
});
