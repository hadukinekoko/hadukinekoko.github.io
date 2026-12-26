(()=>{
 const url='https://formspree.io/f/mjyrjoqq';
 const section=document.createElement('section');
 section.id='feedback';
 section.innerHTML='<h2>ご意見・ご要望</h2><p>お名前・メールアドレスは不要です。個人情報は書かないでください。内容は受付サービス Formspree を通じて運営に届きます。無料枠（月50件）に達すると送れない場合があります。</p><form><label>ご意見・ご要望（1,000文字まで）<textarea name="message" required maxlength="1000" rows="5"></textarea></label><input name="_gotcha" hidden tabindex="-1" autocomplete="off"><button type="submit">送信する</button><p role="status" aria-live="polite"></p></form>';
 document.querySelector('main').append(section);
 const f=section.querySelector('form'),status=f.querySelector('p'),button=f.querySelector('button'),box=f.elements.message;
 f.addEventListener('submit',async e=>{
 e.preventDefault();
 if(button.disabled)return;
 const message=box.value.trim();
 if(!message||box.value.length>1000||f.elements._gotcha.value){status.textContent='内容を1〜1,000文字で入力してください。';return}
 button.disabled=box.readOnly=true;
 status.textContent='送信中です…';
 try{
 const r=await fetch(url,{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams({message,subject:'【APNG工房】ご意見・ご要望',_gotcha:''}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000)});
 if(r.status===429){status.textContent='受付上限に達した可能性があります。時間をおいてお試しください。';return}
 if(!r.ok||(await r.json()).ok!==true)throw Error();
 f.reset();status.textContent='送信を受け付けました。ありがとうございます。';
 }catch{status.textContent='受付を確認できませんでした。入力内容を残しています。時間をおいてお試しください。'}
 finally{box.readOnly=false;setTimeout(()=>button.disabled=false,5000)}
 });
})();
