import React, { useEffect, useRef } from '@shared/deps/react';
import { FCP as BaseFCP } from '../interface';

interface FCP extends BaseFCP {
  data: ArrayBuffer;
  container: React.RefObject<HTMLDivElement>;
}

// 可靠的多扩展名 -> MIME 映射（不依赖 getType）
const EXT_TO_MIME: Record<string, string> = {
  pdf: 'application/pdf',
  html: 'text/html',
  htm: 'text/html',
  txt: 'text/plain',
  log: 'text/plain',
  md: 'text/markdown',
  xml: 'application/xml',
  json: 'application/json',
  csv: 'text/csv',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  wav: 'audio/wav',
  aac: 'audio/aac',
  flac: 'audio/flac',
};

function getExtensionFromProps(props: FCP): string {
  const candidates = [props.ossUrl, props.fileUrl, props.fileName].filter(Boolean);
  for (const candidate of candidates) {
    const match = candidate?.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
    if (match?.[1]) return match[1].toLowerCase();
  }
  return '';
}

function detectMimeFromData(buffer: ArrayBuffer): string | null {
  const view = new Uint8Array(buffer);
  if (view.length < 4) return null;
  if (view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46) return 'application/pdf';
  if (view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4e && view[3] === 0x47) return 'image/png';
  if (view[0] === 0xff && view[1] === 0xd8) return 'image/jpeg';
  if (view[0] === 0x47 && view[1] === 0x49 && view[2] === 0x46) return 'image/gif';
  if (view[0] === 0x52 && view[1] === 0x49 && view[2] === 0x46 && view[3] === 0x46) return 'image/webp';
  if (view[0] === 0x42 && view[1] === 0x4d) return 'image/bmp';
  const sample = new TextDecoder().decode(view.slice(0, 1024));
  if (/^\s*<!DOCTYPE html>/i.test(sample) || /^\s*<html/i.test(sample)) return 'text/html';
  if (/^\s*<\?xml/i.test(sample)) return 'application/xml';
  if (!/[^\x09\x0A\x0D\x20-\x7E]/.test(sample.slice(0, 256))) return 'text/plain';
  return null;
}

const MediaViewer: React.FC<FCP> = props => {
  const { data, fileUrl = '', ossUrl = fileUrl, fileName = '', container } = props;
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!data || !container.current) return;

    const el = container.current;
    let fileExtension = getExtensionFromProps(props);
    let mimeType = 'application/octet-stream';

    // 1. 优先使用本地映射表（完全绕过 getType）
    if (fileExtension && EXT_TO_MIME[fileExtension]) {
      mimeType = EXT_TO_MIME[fileExtension];
    }
    // 2. 如果无扩展名或扩展名不在映射表中，尝试魔数检测
    if (mimeType === 'application/octet-stream') {
      const detected = detectMimeFromData(data);
      if (detected) {
        mimeType = detected;
        if (detected === 'application/pdf') fileExtension = 'pdf';
        else if (detected === 'text/html') fileExtension = 'html';
        else if (detected === 'text/plain') fileExtension = 'txt';
        else if (detected.startsWith('image/')) fileExtension = detected.split('/')[1];
      }
    }
    // 3. 最终兜底：强制作为 PDF（避免下载弹窗）
    if (mimeType === 'application/octet-stream' && data.byteLength > 0) {
      mimeType = 'application/pdf';
      fileExtension = 'pdf';
    }

    const blob = new Blob([data instanceof ArrayBuffer ? new Uint8Array(data) : data], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    blobUrlRef.current = blobUrl;

    while (el.firstChild) el.removeChild(el.firstChild);
    el.style.cssText = '';

    const videoExts = ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv', '3gp'];
    const audioExts = ['mp3', 'ogg', 'oga', 'wav', 'aac', 'm4a', 'webm', 'flac'];
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'];

    let element: HTMLElement | null = null;

    if (videoExts.includes(fileExtension)) {
      const video = document.createElement('video');
      video.controls = true;
      const source = document.createElement('source');
      source.src = blobUrl;
      source.type = mimeType;
      video.appendChild(source);
      element = video;
    } else if (audioExts.includes(fileExtension)) {
      const audio = document.createElement('audio');
      audio.controls = true;
      const source = document.createElement('source');
      source.src = blobUrl;
      source.type = mimeType;
      audio.appendChild(source);
      element = audio;
    } else if (imageExts.includes(fileExtension)) {
      const img = document.createElement('img');
      img.src = blobUrl;
      element = img;
    } else {
      const iframe = document.createElement('iframe');
      iframe.src = blobUrl;
      iframe.style.width = '100%';
      iframe.style.height = `${window.innerHeight - 184}px`;
      iframe.style.border = 'none';
      if (fileExtension === 'html') {
        iframe.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-popups allow-forms');
      }
      element = iframe;
    }

    if (element) {
      if (!(element instanceof HTMLIFrameElement)) {
        element.style.maxWidth = '100%';
        el.style.display = 'flex';
        el.style.justifyContent = 'center';
        el.style.alignItems = 'center';
        el.style.minHeight = '100%';
      } else {
        element.style.display = 'block';
      }
      el.appendChild(element);
    }

    return () => {
      while (el.firstChild) el.removeChild(el.firstChild);
      el.style.cssText = '';
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [data, fileUrl, ossUrl, fileName, container]);

  return null;
};

export default React.memo(MediaViewer);