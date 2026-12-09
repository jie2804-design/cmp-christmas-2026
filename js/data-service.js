const cards = [
  {recipient:'每一位夥伴',senderName:'範例小卡 A',message:'謝謝你讓每個平凡的工作日都多了一點溫暖。',theme:'gold', sticker:'🎄'},
  {recipient:'辛苦的團隊',senderName:'範例小卡 B',message:'這一年一起完成了好多事，祝大家聖誕快樂！',theme:'emerald',sticker:'✨'},
  {recipient:'明年的自己',senderName:'範例小卡 C',message:'願新的一年保有好奇，勇敢開始。',theme:'ruby',sticker:'🎁'},
].map((item, i) => ({ ...item, id:'preview-' + (i+1), cardType:'online', imageUrl:null, createdAt:'2026-12-09T00:00:00Z' }));
export async function fetchPublicCards() { return { cards, stats:{ totalCards:cards.length } }; }
