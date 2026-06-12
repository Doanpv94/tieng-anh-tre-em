const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname);
const brainDir = path.join(__dirname, '..', '..', 'brain', '4e63b0d9-d209-4ea5-85cf-43037c191dc5');
const imagesDir = path.join(srcDir, 'images');

// Đảm bảo thư mục images tồn tại
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir);
}

// Đọc index.html
const indexFile = path.join(srcDir, 'index.html');
let htmlContent = fs.readFileSync(indexFile, 'utf8');

// Tìm tất cả các file hình ảnh tham chiếu từ thư mục brain
const regex = /\.\.\/\.\.\/brain\/4e63b0d9-d209-4ea5-85cf-43037c191dc5\/([^"'\s>]+)/g;
let match;
const filesToCopy = new Set();

while ((match = regex.exec(htmlContent)) !== null) {
  filesToCopy.add(match[1]);
}

// Copy file và thay đổi nội dung html
filesToCopy.forEach(fileName => {
  const srcPath = path.join(brainDir, fileName);
  const destPath = path.join(imagesDir, fileName);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Đã copy: ${fileName}`);
    
    // Thay thế đường dẫn trong html
    const findStr = `../../brain/4e63b0d9-d209-4ea5-85cf-43037c191dc5/${fileName}`;
    const replaceStr = `images/${fileName}`;
    htmlContent = htmlContent.split(findStr).join(replaceStr);
  } else {
    console.log(`Lỗi: Không tìm thấy ${srcPath}`);
  }
});

// Ghi lại file html
fs.writeFileSync(indexFile, htmlContent);
console.log('Đã cập nhật xong index.html');
