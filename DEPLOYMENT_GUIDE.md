# 🚀 Hướng dẫn Deploy lên Vercel

## 📋 Checklist trước khi deploy

### 1. Environment Variables cần thiết:
\`\`\`bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
\`\`\`

### 2. Setup trên Vercel:

#### Bước 1: Đăng nhập Vercel
\`\`\`bash
npm i -g vercel
vercel login
\`\`\`

#### Bước 2: Deploy project
\`\`\`bash
vercel --prod
\`\`\`

#### Bước 3: Thêm Environment Variables
1. Vào Vercel Dashboard
2. Chọn project → Settings → Environment Variables
3. Thêm các biến môi trường:
   - `MONGODB_URI`: Connection string MongoDB
   - `CLOUDINARY_CLOUD_NAME`: Tên cloud Cloudinary
   - `CLOUDINARY_API_KEY`: API key Cloudinary
   - `CLOUDINARY_API_SECRET`: API secret Cloudinary

#### Bước 4: Redeploy
\`\`\`bash
vercel --prod
\`\`\`

## 🔧 Troubleshooting

### Lỗi "Invalid/Missing environment variable: MONGODB_URI"
1. Kiểm tra Environment Variables trên Vercel Dashboard
2. Đảm bảo MongoDB URI đúng format
3. Redeploy sau khi thêm env vars

### Lỗi upload ảnh
1. Kiểm tra Cloudinary credentials
2. Tạo upload preset "room_rental" (unsigned)
3. Kiểm tra CORS settings

### Lỗi build
1. Chạy `npm run build` local để test
2. Kiểm tra TypeScript errors
3. Đảm bảo tất cả dependencies được install

## 🌐 Health Check
Sau khi deploy, truy cập:
\`\`\`
https://your-app.vercel.app/api/health
\`\`\`

Để kiểm tra trạng thái kết nối database và Cloudinary.

## 📱 Test Production
1. Truy cập app trên Vercel URL
2. Test thêm/sửa/xóa phòng
3. Test upload ảnh
4. Kiểm tra responsive trên mobile
