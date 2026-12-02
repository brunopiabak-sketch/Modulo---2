const MAX_SERIAL = 2147483647;

function parseId(value) {
  if (!/^\d+$/.test(String(value))) {
    return null;
  }
  const id = Number(value);
  return id > 0 && id <= MAX_SERIAL ? id : null;
}

module.exports = parseId;
