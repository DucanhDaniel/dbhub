
import fs from 'fs';

/**
 * Ghi dữ liệu ra file JSON
 */
export function writeToFile(outputFilename, data) {
    // 3. Ghi dữ liệu ra file
    try {
        fs.writeFileSync(outputFilename, JSON.stringify(data, null, 4), { encoding: 'utf8' });
        console.log(`Đã ghi thành công dữ liệu vào file: ${outputFilename}`);
    } catch (e) {
        console.error(`Có lỗi khi ghi file: ${e}`);
    }
}
