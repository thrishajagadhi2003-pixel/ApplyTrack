// Hide private numbers before we show or save any text
export function maskSensitive(text = '') {
  return String(text)
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[PAN hidden]')
    .replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, '[ID number hidden]')
    .replace(/\b((?:otp|pin|cvv|password)\b\s*(?:is|:|-)?\s*)\d{3,8}\b/gi, '$1[hidden]')
    .replace(/\b\d{9,18}\b/g, '[number hidden]')
}
