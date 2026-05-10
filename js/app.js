(function(){
  var root=document.documentElement;
  var body=document.body;
  var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state={heat:.32,mouseX:window.innerWidth/2,mouseY:window.innerHeight/2,review:0,currentTemp:null,lastBreezeAt:0,lastBreezeDirection:0};

  function qs(sel,ctx){return (ctx||document).querySelector(sel)}
  function qsa(sel,ctx){return Array.prototype.slice.call((ctx||document).querySelectorAll(sel))}
  function clamp(n,a,b){return Math.max(a,Math.min(b,n))}

  window.addEventListener('load',function(){body.classList.add('is-loaded')});
  setTimeout(function(){body.classList.add('is-loaded')},900);

  var navToggle=qs('.nav-toggle');
  var siteNav=qs('#site-nav');
  if(navToggle&&siteNav){
    navToggle.addEventListener('click',function(){
      var open=!body.classList.contains('nav-open');
      body.classList.toggle('nav-open',open);
      navToggle.setAttribute('aria-expanded',String(open));
    });
    qsa('a',siteNav).forEach(function(a){a.addEventListener('click',function(){body.classList.remove('nav-open');navToggle.setAttribute('aria-expanded','false')})});
  }

  function onPointer(e){
    state.mouseX=e.clientX; state.mouseY=e.clientY;
    root.style.setProperty('--mouse-x',e.clientX+'px');
    root.style.setProperty('--mouse-y',e.clientY+'px');
  }
  window.addEventListener('pointermove',onPointer,{passive:true});

  var header=qs('[data-header]');
  var parallax=qsa('[data-depth]');
  function onScroll(){
    var max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
    var progress=clamp(window.scrollY/max*100,0,100);
    root.style.setProperty('--scroll-progress',progress+'%');
    if(header){header.classList.toggle('is-scrolled',window.scrollY>18)}
    if(!reduced){
      parallax.forEach(function(el){
        var depth=parseFloat(el.getAttribute('data-depth')||0);
        el.style.transform='translate3d(0,'+(window.scrollY*depth)+'px,0)';
      });
    }
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  var revealEls=qsa('.reveal-up,.reveal-fade');
  if('IntersectionObserver' in window && !reduced){
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target)}});
    },{threshold:.14,rootMargin:'0px 0px -8% 0px'});
    revealEls.forEach(function(el){observer.observe(el)});
  }else{revealEls.forEach(function(el){el.classList.add('revealed')})}

  function setupTilt(){
    if(reduced) return;
    qsa('[data-tilt]').forEach(function(card){
      card.addEventListener('pointermove',function(e){
        var r=card.getBoundingClientRect();
        var x=(e.clientX-r.left)/r.width-.5;
        var y=(e.clientY-r.top)/r.height-.5;
        card.classList.add('tilting');
        card.style.transform='perspective(900px) rotateX('+(-y*7)+'deg) rotateY('+(x*7)+'deg) translateY(-6px)';
      });
      card.addEventListener('pointerleave',function(){card.classList.remove('tilting');card.style.transform=''})
    });
  }
  setupTilt();

  function setupMagnetic(){
    if(reduced) return;
    qsa('.magnetic').forEach(function(el){
      el.addEventListener('pointermove',function(e){
        var r=el.getBoundingClientRect();
        var x=e.clientX-(r.left+r.width/2);
        var y=e.clientY-(r.top+r.height/2);
        el.style.transform='translate('+x*.1+'px,'+y*.16+'px)';
      });
      el.addEventListener('pointerleave',function(){el.style.transform=''})
    });
  }
  setupMagnetic();

  function triggerBreeze(kind,amount){
    if(reduced) return;
    var direction=kind==='cool'?-1:1;
    var now=performance.now?performance.now():Date.now();
    if(now-state.lastBreezeAt<95&&state.lastBreezeDirection===direction) return;
    state.lastBreezeAt=now;
    state.lastBreezeDirection=direction;
    var breeze=document.createElement('div');
    breeze.className='breeze-sweep breeze-'+kind;
    breeze.style.setProperty('--breeze-strength',clamp(.74+amount*.18,.78,1.35).toFixed(2));
    for(var i=0;i<11;i++){
      var line=document.createElement('i');
      line.style.setProperty('--top',(8+Math.random()*78).toFixed(1)+'%');
      line.style.setProperty('--width',(28+Math.random()*34).toFixed(1)+'vw');
      line.style.setProperty('--height',(6+Math.random()*10).toFixed(1)+'px');
      line.style.setProperty('--delay',(i*.025+Math.random()*.055).toFixed(3)+'s');
      line.style.setProperty('--drift',((Math.random()-.5)*72).toFixed(1)+'px');
      breeze.appendChild(line);
    }
    body.appendChild(breeze);
    setTimeout(function(){breeze.remove()},1450);
  }

  function setHeatFromTemp(temp,options){
    options=options||{};
    temp=clamp(Math.round(temp),62,80);
    var previous=state.currentTemp;
    var heat=clamp((temp-62)/(80-62),0,1);
    state.currentTemp=temp;
    state.heat=heat;
    root.style.setProperty('--heat',heat.toFixed(3));
    root.style.setProperty('--temp-rotation',(-132+heat*264).toFixed(1)+'deg');
    body.classList.toggle('mode-heat',heat>.58);
    var readout=qs('#temp-readout');
    var heroTemp=qs('#hero-temp');
    var heroMode=qs('#hero-mode');
    var copy=qs('#mode-copy');
    if(readout) readout.textContent=temp;
    if(heroTemp) heroTemp.textContent=temp;
    var label='Balanced airflow';
    var text='Balanced airflow, steady humidity, and quiet equipment performance.';
    if(temp<=67){label='Cooling mode';text='Cooling focus: stronger airflow, humidity control, and fast response during hot weather.'}
    else if(temp>=75){label='Heating mode';text='Heating focus: reliable warmth, clean ignition, safe operation, and consistent room-to-room comfort.'}
    else if(temp===70){label='Maintenance mode';text='Maintenance focus: tune-ups, filter checks, drain lines, airflow, and equipment condition before peak season.'}
    if(heroMode) heroMode.textContent=label;
    if(copy) copy.textContent=text;
    qsa('.mode-chip').forEach(function(chip){chip.classList.toggle('active',parseInt(chip.getAttribute('data-chip'),10)===temp)});
    qsa('#temp-range,#hero-temp-range').forEach(function(input){if(parseInt(input.value,10)!==temp) input.value=String(temp)});
    if(previous!==null&&previous!==temp&&!options.silent){
      triggerBreeze(temp<previous?'cool':'heat',Math.abs(temp-previous));
    }
  }
  var tempRange=qs('#temp-range');
  var heroTempRange=qs('#hero-temp-range');
  var tempInputs=[tempRange,heroTempRange].filter(Boolean);
  if(tempInputs.length){
    setHeatFromTemp(parseInt((heroTempRange||tempRange).value,10),{silent:true});
    tempInputs.forEach(function(input){
      input.addEventListener('input',function(){setHeatFromTemp(parseInt(input.value,10))});
    });
  }
  qsa('[data-temp-step]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var step=parseInt(btn.getAttribute('data-temp-step'),10)||0;
      setHeatFromTemp((state.currentTemp||72)+step);
    });
  });
  qsa('.mode-chip').forEach(function(chip){
    chip.addEventListener('click',function(){
      var temp=parseInt(chip.getAttribute('data-chip'),10);
      setHeatFromTemp(temp);
    });
  });

  var symptomData={
    'not-cooling':{
      priority:'Good service call',
      title:'AC runs but the house is warm',
      copy:'This usually points to airflow restriction, dirty coils, thermostat signal issues, outdoor unit trouble, drain safety switches, or refrigerant-side symptoms.',
      before:['Confirm the thermostat is set to cool and the fan is on auto.','Check whether the air filter is dirty or blocking airflow.','Look for ice on the indoor or outdoor refrigerant lines.'],
      checks:['Filter restriction, blower operation, coil condition, and supply/return airflow.','Electrical controls, outdoor unit operation, drain safety, and refrigerant symptoms.'],
      note:'If the system is iced up, turn cooling off and use fan-only if advised so the equipment can thaw before diagnostics.'
    },
    'no-heat':{
      priority:'Heating diagnostic',
      title:'No heat or weak heat',
      copy:'Heating issues can come from thermostat calls, ignition and safety controls, heat pump defrost behavior, backup heat, airflow restriction, or a blower that is not moving enough air.',
      before:['Make sure the thermostat is set to heat and the schedule is not holding a lower setpoint.','Check the filter and confirm supply registers are open.','If you smell gas or suspect combustion trouble, leave the area and call the utility or emergency service.'],
      checks:['Thermostat signal, ignition or heat pump operation, safety switches, and blower performance.','Airflow through the filter, indoor coil, ducts, supply registers, and return paths.'],
      note:'A heat pump may use backup heat in very cold weather, but frequent auxiliary heat can signal a performance or controls issue.'
    },
    uneven:{
      priority:'Comfort balancing',
      title:'One room never feels right',
      copy:'Room-to-room comfort problems often come from duct leakage, poor return air, closed or blocked registers, insulation gaps, or airflow settings rather than the outdoor unit alone.',
      before:['Open supply registers and make sure furniture is not blocking airflow.','Check whether the room changes when the door is open versus closed.','Note whether the problem is worse in summer, winter, or both.'],
      checks:['Supply and return airflow, duct leakage clues, register placement, and filter restriction.','Thermostat location, equipment run time, and whether the system is sized and balanced for the home.'],
      note:'A room that only improves when the door is open may need a better return-air path.'
    },
    water:{
      priority:'Drain concern',
      title:'Water near the indoor unit',
      copy:'Water around indoor HVAC equipment often points to a clogged condensate drain, frozen coil thawing, disconnected drain tubing, pan overflow, or a safety switch event.',
      before:['Turn the system off if water is actively spreading.','Check whether the filter is very dirty or the indoor coil area is iced.','Keep the area clear and note where the water appears to start.'],
      checks:['Condensate drain, drain pan, float switch, indoor coil condition, and signs of freezing.','Airflow restriction and cooling operation that may have caused coil icing.'],
      note:'Drain problems can create water damage, so this is worth treating as more than a nuisance.'
    },
    'air-quality':{
      priority:'Indoor air review',
      title:'Dust, odors, dry air, or sticky humidity',
      copy:'Indoor air issues can involve source control, moisture, filtration, ventilation, duct leakage, or filters that are too restrictive for the system.',
      before:['Check filter size, fit, and how quickly it gets dirty.','Look for moisture sources, musty areas, or rooms that feel stale.','Write down whether symptoms are seasonal or tied to cooking, cleaning, pets, or remodeling.'],
      checks:['Filter fit and airflow impact, humidity patterns, duct leakage clues, and ventilation needs.','Options for filtration, dehumidification, humidification, or source-control improvements.'],
      note:'Better filtration only helps if the system can still move the right amount of air.'
    },
    noise:{
      priority:'Mechanical check',
      title:'New rattles, buzzing, or short cycling',
      copy:'New sounds or rapid start-stop cycles can involve loose panels, blower issues, electrical components, refrigerant-side symptoms, pressure switches, or airflow restriction.',
      before:['Record when the noise happens: startup, shutdown, outdoor unit, indoor unit, or ductwork.','Check the filter and make sure return grilles are not blocked.','Do not keep forcing a system that repeatedly starts and stops.'],
      checks:['Electrical controls, blower wheel, motor, cabinet panels, outdoor unit operation, and thermostat cycling.','Static pressure clues, filter restriction, duct noise, and safety-control behavior.'],
      note:'A short video of the sound can help the technician identify where to start.'
    }
  };
  var symptomResult=qs('#symptom-result');
  function renderSymptom(key){
    var data=symptomData[key];
    if(!data||!symptomResult) return;
    var priority=qs('#symptom-priority');
    var title=qs('#symptom-title');
    var copy=qs('#symptom-copy');
    var before=qs('#symptom-before');
    var checks=qs('#symptom-checks');
    var note=qs('#symptom-note');
    if(priority) priority.textContent=data.priority;
    if(title) title.textContent=data.title;
    if(copy) copy.textContent=data.copy;
    if(before) before.innerHTML=data.before.map(function(item){return '<li>'+item+'</li>'}).join('');
    if(checks) checks.innerHTML=data.checks.map(function(item){return '<li>'+item+'</li>'}).join('');
    if(note) note.textContent=data.note;
  }
  qsa('.symptom-tab').forEach(function(tab){
    tab.addEventListener('click',function(){
      qsa('.symptom-tab').forEach(function(other){other.classList.remove('active');other.setAttribute('aria-selected','false')});
      tab.classList.add('active');
      tab.setAttribute('aria-selected','true');
      renderSymptom(tab.getAttribute('data-symptom'));
    });
  });

  var roomCopy={
    living:{title:'Uneven comfort check',label:'Living room',copy:'Williams Air can inspect airflow, thermostat placement, filter restriction, and equipment performance.'},
    bedroom:{title:'Quiet nighttime comfort',label:'Bedroom',copy:'Hot or cold bedrooms may point to duct balance, insulation, return-air limits, or equipment cycling.'},
    attic:{title:'Hidden efficiency losses',label:'Attic',copy:'Attic conditions can affect ducts, insulation, air leakage, and how hard HVAC equipment has to work.'},
    air:{title:'Cleaner indoor air',label:'Air quality',copy:'Filtration, humidity, ventilation, and dust concerns can be reviewed as part of a comfort plan.'}
  };
  var details=qs('#room-details');
  qsa('.room').forEach(function(room){
    room.addEventListener('click',function(){
      qsa('.room').forEach(function(r){r.classList.remove('active')});
      room.classList.add('active');
      var data=roomCopy[room.getAttribute('data-room')];
      if(details&&data){details.innerHTML='<span>'+data.label+'</span><strong>'+data.title+'</strong><p>'+data.copy+'</p>'}
    });
  });

  var serviceData={
    cooling:{label:'Cooling diagnostics',title:'Find out why the system is not keeping up.',copy:'Williams Air checks the basics that actually affect comfort: filter restriction, blower operation, coil condition, drain behavior, thermostat signal, outdoor unit condition, and airflow through the home.',items:['Warm air or weak airflow','Drain and coil concerns','Repair or replacement guidance']},
    heating:{label:'Heating service',title:'Reliable warmth depends on controls, airflow, and safety.',copy:'Heating service can include thermostat calls, ignition or heat pump operation, blower performance, safety switches, backup heat behavior, and room-to-room heat delivery.',items:['Furnace and heat pump diagnostics','Control and safety checks','Cold-room troubleshooting']},
    maintenance:{label:'Maintenance',title:'Preventive checks before peak weather hits.',copy:'Seasonal maintenance looks for the things that quietly drag systems down: dirty filters, blocked coils, clogged drains, loose electrical connections, low airflow, and thermostat problems.',items:['Cooling-season preparation','Heating-season preparation','Filter, drain, coil, and airflow review']},
    air:{label:'Airflow and indoor air quality',title:'Comfort problems often start in the duct path.',copy:'Uneven rooms, dust, stale air, humidity, and noisy airflow can point to duct leakage, restricted returns, filtration problems, or an air quality strategy that does not fit the system.',items:['Duct and return-air review','Filtration and humidity conversation','Room balancing recommendations']}
  };
  var serviceDetail=qs('#service-detail');
  qsa('.service-card[data-service]').forEach(function(card){
    card.addEventListener('click',function(){
      qsa('.service-card[data-service]').forEach(function(c){c.classList.remove('active')});
      card.classList.add('active');
      var data=serviceData[card.getAttribute('data-service')];
      if(serviceDetail&&data){
        serviceDetail.innerHTML='<span>'+data.label+'</span><h3>'+data.title+'</h3><p>'+data.copy+'</p><ul>'+data.items.map(function(item){return '<li>'+item+'</li>'}).join('')+'</ul>';
      }
    });
  });

  qsa('[data-filter]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var filter=btn.getAttribute('data-filter');
      qsa('[data-filter]').forEach(function(b){b.classList.remove('active')});
      btn.classList.add('active');
      qsa('.library-card').forEach(function(card){
        var show=filter==='all'||card.getAttribute('data-category')===filter;
        card.classList.toggle('is-hidden',!show);
      });
    });
  });

  var plans={
    spring:{label:'Spring cooling preparation',title:'Before the first heat wave',copy:'Cooling startup checks can catch clogged drains, electrical wear, airflow restriction, and weak performance before the system runs hard.',items:['Condensate drain review','Coil and airflow inspection','Thermostat and startup testing']},
    summer:{label:'Summer performance watch',title:'When the AC is working hardest',copy:'Mid-season issues often show up as long run times, sticky humidity, hot rooms, or unexplained utility spikes.',items:['Filter and airflow check','Humidity conversation','Performance symptoms review']},
    fall:{label:'Fall heating safety check',title:'Before cold weather settles in',copy:'Heating preparation helps confirm safe startup, consistent heat, clear venting, and reliable thermostat operation.',items:['Ignition and controls','Visual safety review','Heat delivery check']},
    winter:{label:'Winter comfort balance',title:'Keep warmth steady',copy:'Cold weather can reveal duct, insulation, thermostat, or heat pump performance issues that were hidden earlier in the year.',items:['Room-to-room comfort review','Heat pump operation','Emergency-readiness planning']}
  };
  var plannerCard=qs('#planner-card');
  qsa('.planner-tab').forEach(function(tab){
    tab.addEventListener('click',function(){
      qsa('.planner-tab').forEach(function(t){t.classList.remove('active')});
      tab.classList.add('active');
      var data=plans[tab.getAttribute('data-plan')];
      if(plannerCard&&data){
        plannerCard.innerHTML='<span>'+data.label+'</span><h2>'+data.title+'</h2><p>'+data.copy+'</p><ul>'+data.items.map(function(item){return '<li>'+item+'</li>'}).join('')+'</ul>';
      }
    });
  });

  var reviews=[
    {quote:'Professional, responsive, and incredibly clean work. The house finally feels balanced.',name:'Williams Air customer'},
    {quote:'They explained everything without pressure. Exactly what a local company should be.',name:'Service customer'},
    {quote:'Our AC was back up quickly, and the follow-up was excellent.',name:'Cooling client'},
    {quote:'Clean installation, great communication, and a noticeable difference in comfort.',name:'Installation customer'}
  ];
  var reviewCard=qs('#review-card');
  var dotWrap=qs('[data-review-dots]');
  function renderReview(){
    if(!reviewCard) return;
    var r=reviews[state.review];
    reviewCard.style.opacity='0';
    reviewCard.style.transform='translateY(10px) scale(.99)';
    setTimeout(function(){
      reviewCard.innerHTML='<div class="stars" aria-label="Five star review">*****</div><blockquote>'+r.quote+'</blockquote><cite>'+r.name+'</cite>';
      reviewCard.style.opacity='1';
      reviewCard.style.transform='';
      if(dotWrap){qsa('i',dotWrap).forEach(function(dot,i){dot.classList.toggle('active',i===state.review)})}
    },130);
  }
  if(dotWrap){reviews.forEach(function(_,i){var d=document.createElement('i');d.className=i===0?'active':'';dotWrap.appendChild(d)})}
  var next=qs('[data-review-next]');
  var prev=qs('[data-review-prev]');
  if(next) next.addEventListener('click',function(){state.review=(state.review+1)%reviews.length;renderReview()});
  if(prev) prev.addEventListener('click',function(){state.review=(state.review-1+reviews.length)%reviews.length;renderReview()});

  var textarea=qs('textarea[name="message"]');
  var count=qs('#char-count');
  if(textarea&&count){
    textarea.addEventListener('input',function(){count.textContent=textarea.value.length});
  }
  qsa('#contact-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.reportValidity()) return;
      var status=qs('#form-status',form)||qs('#form-status');
      var data=new FormData(form);
      var name=(data.get('name')||'there').toString().trim();
      var service=(data.get('service')||'service').toString();
      var msg='Thanks, '+name+'. Your '+service.toLowerCase()+' request is ready. This preview form can be connected to email, CRM, Netlify Forms, Formspree, or another backend before launch.';
      if(status) status.textContent=msg;
      form.classList.add('submitted');
    });
  });

  qsa('.accordion details').forEach(function(detail){
    detail.addEventListener('toggle',function(){
      if(detail.open){qsa('.accordion details').forEach(function(other){if(other!==detail) other.open=false})}
    });
  });

  function setupCanvas(){
    var canvas=qs('#airfield');
    if(!canvas||reduced) return;
    var ctx=canvas.getContext('2d');
    var dpr=Math.min(2,window.devicePixelRatio||1);
    var particles=[];
    function resize(){
      canvas.width=Math.floor(window.innerWidth*dpr);
      canvas.height=Math.floor(window.innerHeight*dpr);
      canvas.style.width=window.innerWidth+'px';
      canvas.style.height=window.innerHeight+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var count=clamp(Math.floor(window.innerWidth/14),70,150);
      particles=[];
      for(var i=0;i<count;i++) particles.push(makeParticle(true));
    }
    function makeParticle(random){
      var dir=Math.random()>.5?1:-1;
      return {x:random?Math.random()*window.innerWidth:-80,y:Math.random()*window.innerHeight,vx:(.18+Math.random()*.58)*dir,vy:(Math.random()-.5)*.18,len:34+Math.random()*90,phase:Math.random()*Math.PI*2,amp:4+Math.random()*12,width:.55+Math.random()*1.8,alpha:.12+Math.random()*.28};
    }
    function mix(a,b,t){return Math.round(a+(b-a)*t)}
    function rgba(t,a){
      var cool=[22,137,220], hot=[239,48,38];
      var r=mix(cool[0],hot[0],t), g=mix(cool[1],hot[1],t), b=mix(cool[2],hot[2],t);
      return 'rgba('+r+','+g+','+b+','+a+')';
    }
    function draw(time){
      ctx.clearRect(0,0,window.innerWidth,window.innerHeight);
      var heat=state.heat;
      for(var i=0;i<particles.length;i++){
        var p=particles[i];
        var wobble=Math.sin(time*.0012+p.phase)*p.amp;
        var dx=p.x-state.mouseX, dy=p.y-state.mouseY;
        var dist=Math.sqrt(dx*dx+dy*dy)||1;
        if(dist<170){
          var push=(170-dist)/170;
          p.x+=(dx/dist)*push*1.8;
          p.y+=(dy/dist)*push*1.8;
        }
        p.x+=p.vx+(heat-.5)*.28;
        p.y+=p.vy+Math.sin(time*.0008+p.phase)*.08;
        if(p.x<-160||p.x>window.innerWidth+160||p.y<-80||p.y>window.innerHeight+80){
          particles[i]=makeParticle(false); particles[i].x=p.x<0?window.innerWidth+100:-100;
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(p.x,p.y);
        ctx.bezierCurveTo(p.x+p.len*.28,p.y+wobble,p.x+p.len*.72,p.y-wobble,p.x+p.len,p.y+Math.sin(time*.001+p.phase)*p.amp*.35);
        ctx.strokeStyle=rgba(clamp(heat+(Math.sin(p.phase)*.16),0,1),p.alpha);
        ctx.lineWidth=p.width;
        ctx.lineCap='round';
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize',resize,{passive:true});
    requestAnimationFrame(draw);
  }
  setupCanvas();
})();
