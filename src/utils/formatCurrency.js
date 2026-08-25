export const formatCurrency = (amount) =>
  `Rs ${Math.round(amount).toLocaleString('en-PK')}`
