function persist(){
 if(developerMode)return true;
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData));return true;}
 catch{return false;}
}
