const getPagination = (page, size, maxLimit = 100) => {
  const parsedPage = Number.parseInt(page, 10);
  const safePage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedSize = Number.parseInt(size, 10);
  const limit =
    Number.isFinite(parsedSize) && parsedSize > 0
      ? Math.min(parsedSize, maxLimit)
      : 10;

  const offset = (safePage - 1) * limit;
  return { limit, offset };
};

const getPagingData = (data, page, limit, dataKey = "data") => {
  const { count: totalItems, rows } = data;
  const parsedPage = Number.parseInt(page, 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const totalPages = limit > 0 ? Math.ceil(totalItems / limit) : 0;

  return {
    totalItems,
    [dataKey]: rows,
    totalPages,
    currentPage,
  };
};

module.exports = {
  getPagination,
  getPagingData,
};
