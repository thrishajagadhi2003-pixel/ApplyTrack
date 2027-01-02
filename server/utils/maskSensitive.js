// Hide private values before we show or save any text
export function maskSensitive(text = '') {
  return String(text)
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[PAN hidden]')
    .replace(/\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g, '[ID number hidden]')
    .replace(/\b((?:password|passcode|pwd)\b\s*(?:is\b|:|=|-)\s*)\S+/gi, '$1[hidden]')
    .replace(/\b((?:otp|pin|cvv)\b\s*(?:is\b|:|=|-)?\s*)\d{3,8}\b/gi, '$1[hidden]')
    .replace(/\b\d{9,18}\b/g, '[number hidden]')
}