export const NPC_STATION_TYPES = [{id:"mining",name:"Шахтарська",buys:["ore"],sells:["ore"]},{id:"industrial",name:"Промислова",buys:["ore"],sells:["parts"]},{id:"trade",name:"Торгова",buys:["ore","parts"],sells:["ore","parts"]}];
export const createNPCStation = (id,type,sysId) => ({id,type,sysId,stock:{ore:0,parts:0},credits:10000});
export const depositOre = (station,amount) => {if(!Number.isSafeInteger(amount)||amount<=0)return false;station.stock.ore+=amount;return true;};
