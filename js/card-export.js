// Minimal uncompressed ZIP for a one-sheet OOXML workbook. User text never becomes a formula.
const MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const enc = new TextEncoder();
const prolog='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const pkg='http://schemas.openxmlformats.org/package/2006/';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const widths=[23,20,22,58,13,11,25];
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++) n=(n>>>1)^((n&1)?0xedb88320:0);
 return n>>>0;
});
function crc32(bytes){
 let n=0xffffffff;
 for(const byte of bytes)n=(n>>>8)^crcTable[(n^byte)&255];
 return (n^0xffffffff)>>>0;
}
function escapeXml(value){
 return String(value??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'')
  .replace(/_x[0-9a-f]{4}_/gi,s=>'_x005F_'+s.slice(1))
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\r/g,'&#13;');
}
function zip(files){
 const chunks=[],dir=[];
 let offset=0,dirSize=0;
 for(const [name,source] of files){
  const filename=enc.encode(name),data=enc.encode(source),crc=crc32(data);
  const head=new DataView(new ArrayBuffer(30));
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(12,33,true);
  head.setUint32(14,crc,true);head.setUint32(18,data.length,true);head.setUint32(22,data.length,true);head.setUint16(26,filename.length,true);
  chunks.push(head.buffer,filename,data);
  const entry=new DataView(new ArrayBuffer(46));
  entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true);entry.setUint16(6,20,true);entry.setUint16(14,33,true);
  entry.setUint32(16,crc,true);entry.setUint32(20,data.length,true);entry.setUint32(24,data.length,true);entry.setUint16(28,filename.length,true);entry.setUint32(42,offset,true);
  dir.push(entry.buffer,filename);dirSize+=46+filename.length;offset+=30+filename.length+data.length;
 }
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,dirSize,true);end.setUint32(16,offset,true);
 return new Blob([...chunks,...dir,end.buffer],{type:MIME});
}
export function makeCardExport(rows){
 const headings=['員工編號','公開署名','祝福對象','小卡內容','公開狀態','有無照片','投稿時間（台灣）'];
 const records=[headings,...rows.map(row=>[row.employee_code,row.public_name,row.recipient,row.message,row.visible?'公開中':'已隱藏',row.has_photo?'有':'無',row.submitted_tw])];
 const recordsXml=records.map((cells,i)=>'<row r="'+(i+1)+'">'+cells.map((value,j)=>
  '<c r="'+String.fromCharCode(65+j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+escapeXml(value)+'</t></is></c>'
 ).join('')+'</row>').join('');
 const colXml=widths.map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('');
 return zip([
  ['[Content_Types].xml',prolog+'<Types xmlns="'+pkg+'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
  ['_rels/.rels',prolog+'<Relationships xmlns="'+pkg+'relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml',prolog+'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="投稿明細" sheetId="1" r:id="rId1"/></sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels',prolog+'<Relationships xmlns="'+pkg+'relationships"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
  ['xl/worksheets/sheet1.xml',prolog+'<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+colXml+'</cols><sheetData>'+recordsXml+'</sheetData><autoFilter ref="A1:G'+records.length+'"/></worksheet>']
 ]);
}
