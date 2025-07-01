import CryptoJS from 'crypto-js';

export const secretKey = 'O7xHvNVEwbzyVh8JDlRaRw=='; // 密钥应该是一个复杂的字符串，长度至少是32个字符

// 加密函数
export const encryptData = (data: string, secretKey: string) => {
	return CryptoJS.AES.encrypt(data, secretKey).toString();
}

// 解密函数
export const decryptData = (ciphertext: string, secretKey: string) => {
	const bytes = CryptoJS.AES.decrypt(ciphertext, secretKey);
	return bytes.toString(CryptoJS.enc.Utf8);
}