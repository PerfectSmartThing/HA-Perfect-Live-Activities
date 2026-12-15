# Perfect Live Activities สำหรับ Home Assistant

[English](README.md) | **ภาษาไทย**

นำข้อมูลจาก Home Assistant มาแสดงเป็น Live Activities บน iPhone และ Live Updates บน Android

> **Developer Preview — v0.3.0** รุ่นทดลองสำหรับทดสอบการทำงานเบื้องต้น ผ่านการตรวจสอบ Source Code และ Syntax แล้ว แต่ยังไม่ได้ทดสอบการทำงานแบบครบวงจรบน Home Assistant และอุปกรณ์มือถือจริงทุกกรณี จึงไม่ควรใช้แทนระบบแจ้งเตือนที่สำคัญหรือระบบความปลอดภัย

## โปรเจกต์นี้ทำอะไรได้บ้าง

Perfect Live Activities เป็น Custom Integration ของ Home Assistant พร้อมหน้า Configuration ใน Sidebar ของ Home Assistant และ Lovelace Card (ตัวเลือกเสริม) สำหรับสร้างกฎเพื่อเริ่ม อัปเดต และจบ Live Activities / Live Updates จากการเปลี่ยนสถานะของ Entity

### ความสามารถในรุ่นทดลองนี้

- ตั้งค่ากฎผ่านเมนู **Perfect Live Activities** ใน Sidebar โดยไม่ต้องเพิ่ม Lovelace Card หรือเขียน YAML สำหรับกฎ
- ใช้ Native Home Assistant Panel และ Native Area / Device / Entity Picker
- เริ่ม Activity เมื่อ Entity ที่เลือกเปลี่ยนเป็นสถานะที่กำหนด
- ล้าง Activity เมื่อ Entity เปลี่ยนเป็นสถานะสิ้นสุดที่กำหนด (เลือกใช้หรือไม่ก็ได้)
- เพิ่มข้อมูลในข้อความได้หลายรายการ:
  - สถานะของ Entity
  - Attribute ของ Entity
  - ข้อความคงที่
  - Home Assistant Template สำหรับผู้ใช้ขั้นสูง
- เลือก Entity ผ่านตัวกรอง Area และ Device
- อัปเดต Activity เมื่อ Entity ที่ใช้เป็นแหล่งข้อมูลมีการเปลี่ยนสถานะ
- ใช้ Entity ตัวเลขเป็น Progress ได้
- รองรับ Native Chronometer โดยอ้างอิงเวลา
- ตั้งค่ารูปแบบ Notification บางส่วน เช่น Icon และสี

## ความต้องการของระบบ

- Home Assistant Core **2026.7.0 ขึ้นไป**
- Home Assistant Companion App
- iOS **17.2 ขึ้นไป** สำหรับ Live Activities บน iPhone
- Android **16 ขึ้นไป** สำหรับ Live Updates บน Android
- ตั้งค่า Notification ของ Companion App ให้ใช้งานได้ แนะนำให้ตั้งค่า Remote URL ของ Home Assistant ให้มือถือเชื่อมต่อได้เมื่ออยู่นอกบ้าน เพื่อให้แอปทำขั้นตอนเตรียม Live Activity ได้

การรองรับและหน้าตาการแสดงผลบางส่วนขึ้นอยู่กับ Home Assistant Companion App และระบบปฏิบัติการของมือถือ

## การติดตั้งผ่าน HACS

ในช่วง Developer Preview นี้ แนะนำให้ติดตั้งผ่าน **HACS Custom Repository**

1. เปิด **HACS** ใน Home Assistant
2. กดเมนูสามจุด แล้วเลือก **Custom repositories**
3. เพิ่ม Repository นี้:
   `https://github.com/perfect-smart-thing/ha-perfect-live-activities`
4. เลือก Category เป็น **Integration** แล้วกด Add
5. ค้นหา **Perfect Live Activities** ใน HACS แล้วกด Download
6. Restart Home Assistant
7. ไปที่ **Settings → Devices & services → Add integration** แล้วเพิ่ม **Perfect Live Activities** เพียงครั้งเดียว
8. Restart Home Assistant หากเมนูยังไม่ปรากฏ จากนั้นเปิด **Perfect Live Activities** จาก Sidebar

ไม่ต้องเพิ่ม Lovelace Resource และไม่ต้องเพิ่ม Card ลงใน Dashboard อีกต่อไป สำหรับผู้ที่ยังต้องการใช้ Card ใน Dashboard สามารถเพิ่ม Resource และใช้ Manual Card ได้ตามเดิม โดย URL คือ `/perfect_live_activities/perfect-live-activities-card.js` และ Resource type เป็น **JavaScript module**

## ทดลองสร้าง Activity แรก

1. เปิด **Perfect Live Activities** จาก Sidebar
2. กด **Create activity**
3. เลือก Area และ/หรือ Device ก่อน แล้วจึงเลือก Trigger Entity (รายการ Entity จะถูกจำกัดตาม Scope ที่เลือก)
4. กำหนดสถานะที่ใช้เริ่ม Activity เช่น `on`
5. กำหนด End State ได้ เช่น `off` (ไม่บังคับ)
6. ระบุ Notify Service ของ Companion App อย่างน้อยหนึ่งรายการ เช่น `notify.mobile_app_iphone`
7. เพิ่ม Data Elements และตั้งค่าหน้าตาตามต้องการ
8. กดบันทึก
9. เปลี่ยนสถานะ Trigger Entity ให้ตรงกับ Start State เพื่อทดสอบ

> การติดตั้งผ่าน HACS Custom Repository ไม่ได้หมายความว่าโปรเจกต์นี้อยู่ใน Official HACS Default Store แล้ว

ระบบใช้ Notification `tag` เพื่อระบุว่าเป็น Activity เดิมที่ต้องอัปเดต ควรกำหนด Tag ที่ไม่ซ้ำกันสำหรับแต่ละกฎ

## ข้อจำกัดของแพลตฟอร์ม

- หน้าตา Live Activity / Live Update แบบ Native ถูกวาดโดย Companion App ตัว Integration นี้ส่งเฉพาะฟิลด์ Notification ที่ API รองรับ ไม่สามารถสร้าง SwiftUI Layout หรือ Dynamic Island แบบกำหนดเองได้อย่างอิสระ
- API ปัจจุบันไม่ได้เปิดให้วางรูปภาพตามตำแหน่งที่ต้องการใน Native Activity
- ข้อมูลจาก Data Builder จะถูกรวมเป็นข้อความ Notification ไม่ได้กลายเป็นช่อง UI Native แยกกัน
- Preview ใน Lovelace เป็นเพียงภาพจำลองคร่าว ๆ ไม่ใช่ตัวอย่างที่ตรงกับหน้าจอ iOS หรือ Android แบบพิกเซลต่อพิกเซล
- หลีกเลี่ยงการส่ง Notification ถี่เกินไป หากต้องการตัวจับเวลาที่เดินต่อเนื่อง ให้ใช้ Native Chronometer แทนการส่งอัปเดตทุกวินาที
- รุ่นทดลองนี้รองรับ Notify Service รูปแบบ `notify.mobile_app_*` เป็นหลัก ยังไม่รองรับระบบ Notification อื่น

## ข้อจำกัดที่ทราบในรุ่นทดลอง

- ยังไม่ได้ทดสอบการทำงานแบบ End-to-End บน Home Assistant จริงครบทุกกรณี
- Activity จะเริ่มเมื่อ Trigger เปลี่ยนสถานะเข้าสู่ Start State หาก Entity อยู่ใน Start State อยู่ก่อนแล้วตอน Integration โหลด ระบบจะยังไม่เริ่ม Activity จนกว่าจะมีการเปลี่ยนสถานะเข้ามาใหม่
- End State เป็นตัวเลือก หากไม่กำหนด Activity จะยัง Active อยู่จนกว่าจะถูกล้างด้วยวิธีอื่นหรือผู้ใช้ลบกฎ
- Progress ต้องเป็นค่าตัวเลข และ Progress Maximum ต้องมากกว่า 0

หากพบปัญหา กรุณาระบุ Home Assistant Version, Companion App Version, เวอร์ชันระบบปฏิบัติการมือถือ, สถานะ Entity ที่เกี่ยวข้อง และ Log ที่จำเป็น ก่อนแชร์ Log โปรดลบ Token, URL ส่วนตัว และข้อมูลส่วนบุคคลออกก่อน

## ตรวจสอบ Source Code ระหว่างพัฒนา

รันคำสั่งจากโฟลเดอร์หลักของ Repository:

```bash
python -m compileall -q custom_components/perfect_live_activities
node --check custom_components/perfect_live_activities/www/perfect-live-activities-card.js
```

คำสั่งเหล่านี้ตรวจสอบ Syntax เท่านั้น ไม่สามารถใช้แทนการทดสอบบน Home Assistant และอุปกรณ์มือถือจริงได้

## License

MIT ดูรายละเอียดในไฟล์ [LICENSE](LICENSE)
