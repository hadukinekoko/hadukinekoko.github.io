// Run setup_ in the Apps Script editor as the owner before deploying.
function setup_(){
 const props=PropertiesService.getScriptProperties();
 if(props.getProperty('sheet'))return;
 const book=SpreadsheetApp.create('APNG工房｜運営への要望（非公開）');
 const sh=book.getSheets()[0];sh.setName('要望');sh.appendRow(['受付ID','受付時刻','分類','検討状況','要望']);
 props.setProperty('sheet',book.getId());
}
function doGet(){return HtmlService.createHtmlOutputFromFile('Form').setTitle('運営への要望').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)}
function submitSuggestion(data){
 const cats=['素材のリクエスト','使い勝手','不具合','その他'];
 if(!data||typeof data.body!=='string'||!cats.includes(data.category)||data.trap||!data.body.trim()||data.body.trim().length>1000)throw Error('入力を確認してください。');
 const lock=LockService.getScriptLock();lock.waitLock(5000);
 try{
 const props=PropertiesService.getScriptProperties(),day=Utilities.formatDate(new Date(),'Asia/Tokyo','yyyyMMdd'),n=props.getProperty('day')===day?Number(props.getProperty('count')||0):0;
 if(n>=200)throw Error('受付上限です。');
 const sh=SpreadsheetApp.openById(props.getProperty('sheet')).getSheetByName('要望');
 const row=sh.getLastRow()+1,id=Utilities.getUuid();
 sh.getRange(row,1,1,4).setValues([[id,new Date(),data.category,'未確認']]);
 try{sh.getRange(row,5).setRichTextValue(SpreadsheetApp.newRichTextValue().setText(data.body.trim()).build());SpreadsheetApp.flush()}catch(e){sh.deleteRow(row);throw e}
 props.setProperties({day:day,count:String(n+1)});return id;
 }finally{lock.releaseLock()}
}
