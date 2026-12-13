# DEPLOYMENT GUIDE — GitHub + Vercel (Static-First Local Architecture)

**THE DETECTIVE FILES** ถูกออกแบบเป็น Static-First Web Application 100% ที่ทำงานบนเบราว์เซอร์ของผู้เล่นโดยตรง (Zero VPS, Zero Cloud Database, Zero Server Cost) ข้อมูลการสืบสวนทั้งหมดบันทึกในเครื่องผู้เล่นผ่าน **IndexedDB** และ **LocalStorage** พร้อมระบบ Export/Import Save File (`.json`) และ **Service Worker** สำหรับเล่นออฟไลน์หลังโหลดครั้งแรก

---

## 1. การรันในเครื่อง (Local Development)

```bash
npm install
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173`

### การรันชุดทดสอบอัตโนมัติ (Content Integrity & Deduction QA)

```bash
npm test
```

### การสร้าง Production Build

```bash
npm run build
npm run preview
```

---

## 2. การอัปโหลดขึ้น GitHub

```bash
git init
git add .
git commit -m "Initial production release: The Detective Files (Ashford City & Case 01)"
git branch -M main
git remote add origin https://github.com/<your-username>/the-detective-files.git
git push -u origin main
```

> [!IMPORTANT]
> ห้ามใส่ API Keys, Secrets หรือไฟล์ `.env` ลงใน Repository โปรเจกต์นี้ไม่จำเป็นต้องใช้ Environment Variables ใด ๆ ในการ Deploy

---

## 3. การเชื่อม GitHub กับ Vercel

1. เข้าสู่ระบบ [Vercel Dashboard](https://vercel.com)
2. กด **Add New → Project** และเลือก Repository `the-detective-files` จาก GitHub
3. Vercel จะตรวจจับการตั้งค่าจาก `vercel.json` อัตโนมัติ:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. กด **Deploy**
5. ทุกครั้งที่มีการ `git push` ไปยัง branch `main` ระบบจะสร้างและเผยแพร่เวอร์ชันใหม่ให้อัตโนมัติ

---

## 4. การใช้งานแบบออฟไลน์ (Offline Play)

1. เปิดเว็บไซต์ครั้งแรกขณะเชื่อมต่ออินเทอร์เน็ตเพื่อให้ Service Worker (`/sw.js`) แคชโค้ดแอปพลิเคชันและไฟล์ภาพทั้งหมดในเครื่อง
2. หลังจากสถานะการโหลดเสร็จสมบูรณ์ สามารถเล่นต่อได้แม้ตัดการเชื่อมต่ออินเทอร์เน็ต
3. แนะนำให้กด **ส่งออกไฟล์บันทึก (.json)** ในหน้า Settings เป็นระยะเพื่อสำรองความคืบหน้าข้ามเครื่องหรือก่อนล้างแคชเบราว์เซอร์
