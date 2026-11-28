/* Local demo data. Replace this object with API responses when backend is ready. */
window.LIFESYNC_DATA = {
  user:{name:"Alex Johnson",firstName:"Alex",email:"alex@lifesync.id",memberId:"LS-2048"},
  device:{name:"Myo-Guard Smart Patch",id:"MG-2026-001",status:"connected",battery:86,signalQuality:98},
  metrics:{heartRate:72,hrv:54,qt:390,liveHeartRate:74},
  readings:[
    {time:"09:40 AM",heartRate:74,status:"Normal"},
    {time:"09:35 AM",heartRate:72,status:"Normal"},
    {time:"09:30 AM",heartRate:73,status:"Normal"},
    {time:"09:25 AM",heartRate:71,status:"Normal"},
    {time:"09:20 AM",heartRate:75,status:"Normal"}
  ],
  contacts:[
    {name:"Sarah Johnson",relation:"Family · Primary contact",phone:"+62 812-0000-1234"},
    {name:"Michael Johnson",relation:"Family contact",phone:"+62 813-0000-5678"}
  ],
  notifications:[
    {title:"Device connected",message:"Myo-Guard Smart Patch berhasil terhubung.",time:"Today · 09:30 AM",type:"device",unread:true},
    {title:"Daily health summary",message:"Ringkasan pemantauan harian Anda telah diperbarui.",time:"Today · 08:00 AM",type:"normal",unread:true},
    {title:"Measurement synced",message:"Data pengukuran berhasil disinkronkan.",time:"Yesterday · 09:15 PM",type:"device",unread:false}
  ],
  charts:{
    day:[69,72,70,74,73,71,75,72,70,73,76,72,71,74,72,70,73,75,72,74,71,73,72,74],
    week:[68,70,72,71,74,73,72],
    month:[70,72,71,73,74,72,75,73,71,72,74,70],
    year:[73,72,74,71,72,70,73,72,74,71,73,72]
  }
};