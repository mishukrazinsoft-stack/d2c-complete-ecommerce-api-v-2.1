const functionName = (itemList, ID = null) => {
  console.log(ID);
  let items;

  if (ID === null) {
    items = itemList.filter(
      (item) => item.ID === null || item.ID === undefined
    );
  } else {
    items = itemList.filter((item) => item.ID == ID.toString());
  }

  const newList = items.map((item) => ({
    _id: item._id,
    name: item.name,
    pID: item.ID,
    children: functionName(itemList, item._id),
  }));

  return newList;
};
