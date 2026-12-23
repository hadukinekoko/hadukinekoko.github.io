// Bind this script to the private response spreadsheet. Run setup_ once.
function setup_(){
 const book=SpreadsheetApp.getActiveSpreadsheet();
 if(!book.getSheetByName('ページ内要望'))book.insertSheet('ページ内要望').appendRow(['受付ID','受付時刻','分類','検討状況','要望']);
 PropertiesService.getScriptProperties().setProperty('sheet',book.getId());
}
function doGet(){return HtmlService.createHtmlOutputFromFile('Form').setTitle('運営への要望').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)}
function submitSuggestion(data){
 const cats=['素材のリクエスト','使い勝手','不具合','その他'];
 if(!data||typeof data.body!=='string'||!cats.includes(data.category)||data.trap||!data.body.trim()||data.body.length>1000)throw Error('入力を確認してください。');
 const lock=LockService.getScriptLock();lock.waitLock(5000);
 try{
 const props=PropertiesService.getScriptProperties(),day=Utilities.formatDate(new Date(),'Asia/Tokyo','yyyyMMdd'),n=props.getProperty('day')===day?Number(props.getProperty('count')||0):0;
 const now=Date.now(),last=Number(props.getProperty('last')||0);
 if(now-last<3000||n>=200)throw Error('受付上限です。');
 const sh=SpreadsheetApp.openById(props.getProperty('sheet')).getSheetByName('ページ内要望');
 const row=sh.getLastRow()+1,id=Utilities.getUuid();
 sh.getRange(row,1,1,4).setValues([[id,new Date(),data.category,'未確認']]);
 try{sh.getRange(row,5).setRichTextValue(SpreadsheetApp.newRichTextValue().setText(data.body.trim()).build());SpreadsheetApp.flush();const cell=sh.getRange(row,5);if(cell.getFormula()||cell.getDisplayValue()!==data.body.trim())throw Error('保存失敗')}catch(e){sh.deleteRow(row);throw e}
 props.setProperties({last:String(now),day:day,count:String(n+1)});return id;
 }finally{lock.releaseLock()}
}
