// 청주 오늘 날씨 요약
// 지금은 data/sample.json의 가상 예시 값을 보여 준다. 기상청 인증키를 받으면 이 부분을 실제 데이터로 바꾼다.
// 판단 기준은 PRD(01_Projects/날씨-요약-대시보드/PRD.md)와 같다.

const UMBRELLA_POP = 70; // 강수확률 70% 이상이면 우산

function clothesFor(minT) {
  if (minT < 0) return { text: '패딩', rule: '0℃ 미만 → 패딩' };
  if (minT < 10) return { text: '코트·두꺼운 외투', rule: '0℃ 이상 10℃ 미만 → 코트·두꺼운 외투' };
  return { text: '가벼운 겉옷', rule: '10℃ 이상 → 가벼운 겉옷' };
}

function todayLabel() {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'long'
  }).format(new Date());
}

const $ = (id) => document.getElementById(id);

function render(sample, rainy) {
  document.body.className = rainy ? 'rain' : 'sun';
  document.querySelector('meta[name="theme-color"]').content = rainy ? '#1F2A44' : '#F4F5F9';

  const temps = sample.hours.map((h) => h.temp);
  const pops = sample.hours.map((h) => h.pop);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const maxPop = Math.max(...pops);
  const needUmbrella = maxPop >= UMBRELLA_POP;
  const clothes = clothesFor(minT);

  $('umbrellaText').textContent = needUmbrella ? '우산 챙기세요' : '우산 필요 없어요';
  $('umbrellaText').classList.toggle('alert', needUmbrella);
  $('maxPop').innerHTML = `${maxPop}<small>%</small>`;
  $('maxPop').classList.toggle('alert', needUmbrella);

  $('clothes').textContent = clothes.text;
  $('clothesRule').textContent = `기준: 최저기온 ${clothes.rule}`;
  $('minT').textContent = `${minT}°`;
  $('maxT').textContent = `${maxT}°`;
  $('wind').innerHTML = `${sample.wind}<small> m/s</small>`;

  const tbody = $('hours');
  tbody.replaceChildren();
  for (const h of sample.hours) {
    const tr = document.createElement('tr');
    if (h.pop >= UMBRELLA_POP) tr.className = 'hi';
    const width = h.pop === 0 ? 0 : Math.max(h.pop, 4);
    tr.innerHTML = `
      <th scope="row">${h.time}</th>
      <td class="r">${h.temp}°</td>
      <td class="r"><div class="pop"><div class="track"><div class="bar" style="width:${width}%"></div></div><span>${h.pop}%</span></div></td>`;
    tbody.appendChild(tr);
  }

  $('toggle').textContent = rainy ? '맑은 날 예시 보기' : '비 오는 날 예시 보기';
}

async function main() {
  $('today').textContent = todayLabel();
  const res = await fetch('data/sample.json', { cache: 'no-store' });
  const data = await res.json();
  $('region').textContent = data.region;

  let rainy = false;
  render(data.samples.sunny, rainy);
  $('toggle').addEventListener('click', () => {
    rainy = !rainy;
    render(rainy ? data.samples.rainy : data.samples.sunny, rainy);
  });
}

main().catch(() => {
  $('umbrellaText').textContent = '데이터를 불러오지 못했어요';
});
