// Builds a stable line id + unit price for a cart entry from a menu
// item, chosen size, and chosen add-ons — so identical configurations
// merge into one cart line while different ones stay separate.

export function buildCartLine({ item, size, addons = [], quantity = 1 }) {
  const sizeId = size?.id || 'default'
  const addonIds = addons.map((a) => a.id).sort().join(',')
  const lineId = `${item.id}__${sizeId}__${addonIds}`

  const unitPrice =
    item.basePrice +
    (size?.priceDelta || 0) +
    addons.reduce((sum, a) => sum + a.price, 0)

  return {
    lineId,
    itemId: item.id,
    name: item.name,
    image: item.image,
    size: size ? size.label : null,
    addons: addons.map((a) => a.name),
    unitPrice,
    quantity,
  }
}
