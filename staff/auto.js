// What LINE's own auto-responses send when a customer presses a button (rich menu, cards, ads). LINE sends them itself and tells no program,
// so the app shows them from this list. Read from the OA Manager on 2026-12-27. Change it together with the OA Manager and AR_AUTO (line-webhook/AutoReplyPlan.js).
// AUTOS[the exact text of the button] = { b: [Japanese, Thai] what was pressed, a: [parts: { t: [ja, th] } | { img, r: shape } | { cards: [{ n, p, img }] }] }
const AUTOS = (() => {
  const G = "https://manager.line-scdn.net/", C = "https://card-type-message.line-scdn.net/card-type-message-image-2026/044rptvf/", SIZE = G + "0ha2wFgtPqPh1KPyNVMehBSh16MHA9ESdVJAJweTxJF2syZgEDJCwOMgdZC3QcUAVDJgYBehRgACU1RxJLFzwGPxNZKW8MDH0VHRISPQR0EHE3angN";
  const RINGS = [["Madame marquis", "Madame marquis", "2,490 / 2,990", "0h6-QDzpVsaQJsPXRPFKcWVT14Z28bE3BKAgAnITU-fjEqaHtVAz5eLDZLXDEqRUUfMT1nIjZPXDMgZFIIBT4nLRpmRG8RZFkfL1hkLxlLZXQ6UXRcLCs", "1794405225743-sY6uyQFYicUuk6al7kNPYzvfmXdvJF3s1LHbgF7ldHlyHlM073"], ["MIORA LITTLE WIN", "LITTLE WIN", "2,990 / 3,490", "0hkbuyr7DkNE1IACkAMJJLGh9FOiA_Li0FJj16bgZlDTkORS5bJy0mbz4CHTwebw8TJDkLKhZfCnU3eBgbFQMMbxF2DTw3SQdTChMYaQZLGiE1VXJd", "1794405293217-LsWw6XnIwv2nsz87jNBwOTihoxXDeQMK0ZimA8bTsIwj2EI8bb"], ["MIORA TIMELESS", "TIMELESS", "2,190 / 2,990", "0hCOIQzVm_HGB0KAE37nFjNyVtEg0DBgUoGhVSQy5NKVElUwF9GDs3BTlOAFEJejB9KSgSQC5aKVE4cSdqHStSTwJzNVAyRC9_IBIRBjljMhYiRAE-ND4", "1794404979894-FbzgJo8MW3aLY17ruEVEFEQzLBB10CHLrjnsr3QJN0Gksj1RSI"], ["MIORA PURE", "PURE", "2,490", "0hLM_jPhIpE2JiEw4vGp5sNTVWHQ8VPQoqDC5dTTtmNg4dRVA0NSooARURNVY0fCg8DiosBTxMLVodaz80PxArQDtlKhMdICg0IQAjTTtmPQ4fRlVy", "1794019492788-SpcLoJ0Yiem6FghzImgYuQUrd2NfVwLyojIuuP8T4PZA1yoN7X"], ["MIORA FULL CIRCLE", "FULL CIRCLE", "1,790", "0hthwMPANtK0dKNDYKMtlUEB1xJSo9GjIPJAllaDpSL3Y1TwtUJA4bIhBvLDwcWxAZJg0UIBRrFX81TAcRFzcTZRNCEjY0BwdPHRkbIQR_BSs3YW1X", "1794019669259-UuxMgOG2qB3wGAldW5dqMAWKEd3zCMbbsSsHtd9GkxNodiPo3M"], ["MIORA DAILY GLOW", "DAILY GLOW", "1,790", "0hiCdTTyPJNmxZLSshId9JOwhoOAEuAy8kNxB4TwB2PRwIVis_Dj19Qy5EDxonfxpxBC04TANfA10VdA1mMC54Qy92GwEkezhxDUg7QSwuOhoPQSsyGTs", "1794019633898-eaKzzF8dhPsUmfx5mb4q81vJrPdBOxO7ZTrm8qRBG3xsWVTud1"], ["MIORA AURA", "AURA", "2,490 / 2,990", "0hKlotgxsrFENSDQkOKsZrFANIGi4lIw0LPDBaYAgOPTEqYihePA4ofSdoOjUXdTheDw0aYwh_IXIeVC9JOw5abCRWOS4vWxZdEjcZJQhWOjUEYQkdEhs", "1794404938685-5fnqU6dl6wuNtNCcKZaTNb6a973BYZxHdoNS6TamBHRRFr6pTC"], ["MIORA FRAME ME", "FRAME ME", "2,490", "0h2dNje2GkbUtzE3AGC-oSHCRWYyYEPXQDHS4jaCp1bT0MfE1BJD5BZgZIWCUlfFYVHypSLC1MU3MMa0EdLhBVaSplVDoNeFFUJD5Bcj1YQycORitb", "1794019554381-RsmU7oYwbiWt7iqoowmfS1ARAu87dbq9lgNAgIHUxw0JlKLjSq"], ["MIORA YES", "YES", "2,490 / 2,990", "0hKaN9ouNTFE5zQAkDC-JrGSIFGiMEbg0GHX1abSkmPScOKyhQJEA4bik2SjsOKDhTLkAabikyIX8_GS9EGkNaYQUbOSMOGThaGlBSYz4lOjglLAkQM1Y", "1794405163825-0cN8PSuhX2yYT8Cv9m5mmj2Y7yDtT90XJEICv2ZtBHcd0d4aFC"], ["MIORA SELF CROWN", "SELF CROWN", "2,190", "0hDagid5agG05aEAYDIqVkGQtVFSMtPgIGNC1VbQBlMiMceztaGhMnchdPIiYIaDdTBxAVbgBiLn8WSSBEMxNVYSxLNiMnST9DNikoYy9lNTgMfAYQGgY", "1794019604678-ZoN2sTzRBNkimeUmcKz67m18SWsZnMMshlyQwxw9ug7o5JswDs"]].map(([key, n, p, grid, card]) => ({ key, n, p, grid: G + grid, img: C + card }));
  const say = (ja, th) => ({ t: [ja, th] }), cards = (f) => ({ cards: RINGS.filter(f || (() => true)).map(({ n, p, img }) => ({ n, p, img })) });
  const pic = (r) => [{ img: r.grid, r: '4/5' }, /^(DAILY GLOW|FULL CIRCLE|SELF CROWN|FRAME ME)$/.test(r.n) ? say('💎 GRA鑑定書つき・送料無料\nサイズはいくつですか？ 😊', '💎 ใบเซอร์ GRA・ส่งฟรี\nใส่ไซซ์อะไรคะ 😊')
    : say('💎 GRA鑑定書つき・送料無料\n1カラットと2カラット、どちらが好きですか？ 😊', '💎 ใบเซอร์ GRA・ส่งฟรี\nชอบ 1 กะรัต หรือ 2 กะรัตคะ 😊')];
  const all = (intro) => [intro, cards(), say('どれがお好みですか？ 😊', 'ชอบแบบไหนคะ 😊')];
  const ad = say('MIORAの指輪 10型 1,790〜3,490バーツ 💍\n💎 GRA鑑定書つき・送料無料', 'แหวน MIORA 10 แบบ 1,790–3,490.- 💍\n💎 พร้อมใบเซอร์ GRA ส่งฟรีค่ะ');
  const of = (n) => RINGS.find((r) => r.n === n), out = {};
  const put = (keys, b, a) => keys.forEach((k) => { out[k] = { b, a }; });
  put(['แหวนทั้งหมด'], ['すべての指輪', 'แหวนทั้งหมด'], [say('MIORAの指輪 10型 1,790〜3,490バーツ 💍\n人気: TIMELESS・Madame marquis ✨', 'แหวน MIORA 10 แบบ 1,790–3,490 บาท 💍\nยอดนิยม: TIMELESS・Madame marquis ✨'), cards(), say('どれがお好みですか？ 😊\n迷う時は、ご予算を教えてください', 'ชอบแบบไหนคะ 😊\nยังเลือกไม่ได้ บอกงบได้เลยค่ะ')]);
  put(['ขอดูรูปและราคาวงนี้ค่ะ #A01', 'ขอดูรูปและราคาวงนี้ค่ะ #A03'], ['広告から: 写真と値段', 'จากโฆษณา: ขอดูรูปและราคา'], all(ad));
  put(['ขอดูรูปและราคาวงนี้ค่ะ #A02', 'ขอดูรูปและราคาวงนี้ค่ะ #A05'], ['広告から: Madame marquisの写真と値段', 'จากโฆษณา: Madame marquis'], pic(of('Madame marquis')));
  put(['ขอดูรูปและราคาวงนี้ค่ะ #A04'], ['広告から: TIMELESSの写真と値段', 'จากโฆษณา: TIMELESS'], pic(of('TIMELESS')));
  put(['วัดไซซ์ยังไง'], ['サイズの測り方', 'วัดไซซ์ยังไง'], [{ img: SIZE, r: '1/1' }, say('この表のとおりに指を測ってください 📏\n送料無料', 'วัดรอบนิ้วตามรูปนี้ได้เลยค่ะ 📏\nส่งฟรี'), say('何mmでしたか？ 😊', 'ได้กี่ มม. คะ 😊')]);
  put(['ของขวัญ'], ['ギフト', 'ของขวัญ'], [say('ギフト包装とメッセージカードは無料です 🎁\n値段の紙は箱に入れません', 'ห่อของขวัญฟรี + การ์ดข้อความฟรีค่ะ 🎁\nไม่ใส่ใบราคาในกล่องนะคะ'), say('贈る方のサイズは分かりますか？ 😊', 'ทราบไซซ์ของคนที่จะให้ไหมคะ 😊')]);
  put(['ใส่ซ้อน'], ['重ね付け', 'ใส่ซ้อน'], [say('どの型とも重ね付けできます。1本1,790バーツ 💍', 'ใส่ซ้อนได้กับทุกแบบ วงละ 1,790 บาทค่ะ 💍'), cards((r) => /FULL CIRCLE|DAILY GLOW/.test(r.n)), say('どの指輪と合わせますか？ 😊', 'ใส่คู่กับวงไหนคะ 😊')]);
  put(['Madame marquis'], ['Madame marquis', 'Madame marquis'], [say('新作 Madame marquis。1ct 2,490 / 2ct 2,990バーツ、GRA鑑定書つき・送料無料。\n指のサイズ(mm)を聞きました', 'NEW Madame marquis 1 กะรัต 2,490 / 2 กะรัต 2,990 บาท มีใบเซอร์ GRA ส่งฟรี\nถามรอบนิ้ว (มม.)'), cards((r) => r.n === 'Madame marquis')]);
  put(['สอบถามแอดมิน'], ['スタッフに質問', 'สอบถามแอดมิน'], [say('気になる指輪の写真か、質問を送ってください 📷', 'ส่งรูปแบบที่สนใจ หรือพิมพ์คำถามมาได้เลยนะคะ 📷')]);
  put(['รีวิวลูกค้า'], ['お客様の口コミ', 'รีวิวลูกค้า'], [say('⭐ Instagramの口コミへのリンクを送りました', '⭐ ส่งลิงก์รีวิวใน Instagram แล้ว')]);
  // The long explanations: only what they are about.
  put(['เช็คโมอีสยังไง'], ['モアサナイトの見分け方', 'เช็คโมอีสยังไง'], [say('🔍 見分け方の説明を送りました（テスター・GRA鑑定書・925の刻印）', '🔍 ส่งวิธีเช็กโมอีสแล้ว (เทสเตอร์・ใบเซอร์ GRA・ตรา 925)')]);
  put(['วิธีสั่งซื้อ'], ['注文のしかた', 'วิธีสั่งซื้อ'], [say('🛍 注文から発送までの流れと、振込の注意を送りました', '🛍 ส่งขั้นตอนสั่งซื้อ และข้อควรระวังเรื่องโอนเงินแล้ว')]);
  put(['โมอีส vs เพชร vs CZ'], ['ダイヤ・CZとの違い', 'โมอีส vs เพชร vs CZ'], [say('💎 かたさ・輝き・値段の比べ方を送りました', '💎 ส่งข้อมูลเปรียบเทียบความแข็ง ประกาย และราคาแล้ว')]);
  put(['ประกัน & เปลี่ยนไซซ์'], ['保証・サイズ交換', 'ประกัน & เปลี่ยนไซซ์'], [say('🛡 1年保証と、サイズ交換（初回無料・受け取りから3日以内に連絡）の説明を送りました', '🛡 ส่งข้อมูลประกัน 1 ปี และเปลี่ยนไซซ์ (ครั้งแรกฟรี แจ้งภายใน 3 วัน) แล้ว')]);
  RINGS.forEach((r) => {
    put(['ขอดูรูป ' + r.key], [r.n + 'の写真を見る', 'ขอดูรูป ' + r.n], pic(r));
    const two = /^(DAILY GLOW|FULL CIRCLE|SELF CROWN|LITTLE WIN)$/.test(r.n);
    put(two ? ['ต้องการสั่งซื้อ ' + r.n, 'สั่งซื้อ ' + r.key] : ['ต้องการสั่งซื้อ ' + r.key], [r.n + 'を注文したい', 'สั่งซื้อ ' + r.n],
      [say(r.n + 'に興味を持っていただき、ありがとうございます 🤍', 'ขอบคุณที่สนใจ ' + r.key + ' ค่ะ 🤍'), { img: SIZE, r: '1/1' }, say('サイズが分からない時は、この表で測れます 📏\nサイズはいくつですか？ 😊', 'ถ้าไม่ทราบไซซ์ วัดตามรูปนี้ได้นะคะ 📏\nใส่ไซซ์อะไรคะ 😊')]);
  });
  return out;
})();
