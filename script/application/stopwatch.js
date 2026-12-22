var minutes=0,seconds=0,milliSec=0,interval,index=1,min=document.getElementById("min"),sec=document.getElementById("sec"),msec=document.getElementById("msec"),stopBtn=document.getElementById("stopBtn"),pauseBtn=document.getElementById("pauseBtn"),lapBtn=document.getElementById("lapBtn"),stopReset=document.getElementById("stopReset"),myTable=document.getElementById("my-table"),tbody=document.createElement("tbody");myTable.appendChild(tbody);function stopWatchTimer(){milliSec++,milliSec>=100&&(milliSec=0,seconds++),seconds>=60&&(seconds=0,minutes++),min.innerHTML=`${minutes<10?"0"+minutes:minutes}:`,sec.innerHTML=`${seconds<10?"0"+seconds:seconds}:`,msec.innerHTML=`${milliSec<10?"0"+milliSec:milliSec}`}function startStopWatch(){clearInterval(interval),interval=setInterval(stopWatchTimer,10),stopReset.disabled=!1,pauseBtn.disabled=!1,lapBtn.disabled=!1,stopBtn.disabled=!0}function pauseStopWatch(){clearInterval(interval),pauseBtn.disabled=!0,stopBtn.disabled=!1}function reset(){clearInterval(interval),minutes=0,seconds=0,milliSec=0,index=1,min.innerHTML="00:",sec.innerHTML="00:",msec.innerHTML="00",tbody.innerHTML="",stopReset.disabled=!0,pauseBtn.disabled=!0,stopBtn.disabled=!1,lapBtn.disabled=!0}function showLap(){let lapRow=`
     <tbody>
          <tr>
               <th>${index++})</th>
               <td>${minutes} мин</td>
               <td>${seconds} сек</td>
               <td>${milliSec} мс</td>
          </tr>
     </tbody>`;tbody.insertAdjacentHTML("beforeend",lapRow)}UstaziumAct({startStopWatch:()=>startStopWatch(),pauseStopWatch:()=>pauseStopWatch(),showLap:()=>showLap(),reset:()=>reset()});
