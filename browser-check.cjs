// Optional browser regressions. Use an isolated context and synthetic demo data only.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {join}=require('node:path');
const {chromium,webkit}=require('playwright');

const engine=process.argv[2]||'chromium';
const url=pathToFileURL(join(__dirname,'index.html')).href;
async function check(){
  assert.ok(['chromium','chrome','webkit'].includes(engine));
  const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chrome'?{channel:'chrome'}:{});
  try{
    const page=await browser.newPage({
      viewport:engine==='webkit'?{width:320,height:568}:{width:390,height:844},
      isMobile:true,hasTouch:true,locale:'ru-RU',colorScheme:engine==='webkit'?'dark':'light'
    });
    page.setDefaultTimeout(7500);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    const find=selector=>page.locator(selector);
    const button=name=>page.getByRole('button',{name,exact:typeof name==='string'});
    const field=name=>find('input[name="'+name+'"]');
    const trigger=name=>find('.chooser').filter({has:field(name)}).locator('.filter-picker-trigger');
    const action=(act,id)=>find('[data-action="'+act+'"]'+(id?'[data-id="'+id+'"]':'')).filter({visible:true}).first().click();
    const choose=async(name,value)=>{
      await trigger(name).click();
      await find('.filter-option').filter({hasText:value}).first().click()
    };
    const screen=name=>find('html[data-screen="'+name+'"]').waitFor();
    await page.goto(url);
    await button('Открыть календарь').click();
    await action('home','profile');
    const create=button('Создать соревнование');
    assert.equal(await find('.dock-create').count(),0);
    await action('actor','demo:organizer');
    await find('[data-action=manage]').waitFor();
    for(const tab of ['profile','applications','calendar']){
      if(tab!=='profile')await action('home',tab);
      await create.waitFor();
      const bounds=await find('.mobile-tabs').evaluate(footer=>{
        const bar=footer.querySelector('.dock').getBoundingClientRect();
        const plus=footer.querySelector('.dock-create').getBoundingClientRect();
        return plus.right<=innerWidth&&bar.left>=0&&plus.left>bar.right&&
          Math.abs(plus.height-plus.width)<1&&Math.abs(bar.height-plus.height)<1&&
          [...footer.querySelectorAll('.nav-item')].every(el=>el.scrollWidth<=el.clientWidth+1)
      });
      assert.ok(bounds,'Dock and creation button fit on '+tab);
      await create.tap();
      await screen('event-form');
      assert.equal(await find('.dock-create').count(),0);
      if(tab==='calendar'){
        const times=find('input[data-time]');
        const centered=()=>find('input[data-time],input[data-date]').evaluateAll(inputs=>inputs.every(el=>{
          const box=el.closest('.max-input-shell').getBoundingClientRect();
          const field=el.getBoundingClientRect();
          return Math.abs((field.top+field.bottom-box.top-box.bottom)/2)<0.5
        }));
        assert.equal(await times.count(),4);
        assert.ok(await centered());
        for(const t of await times.all()){
          await t.fill('0930');await t.blur();
          assert.equal(await t.inputValue(),'09:30')
        }
        assert.ok(await centered());
        await action('back');
        await button('Выйти без сохранения').click()
      }else await action('back');
      await screen(tab)
    }
    const chips=find('.sport-chip');
    const order=()=>chips.evaluateAll(all=>all.map(el=>[el.textContent,el.offsetLeft]));
    await page.evaluate(()=>document.fonts.ready);
    const original=await order();
    for(const sport of ['Бег','Теннис','Все']){
      await chips.filter({hasText:sport}).tap();
      assert.deepEqual(await order(),original)
    }
    await find('.filter-toggle').tap();
    const combo=name=>page.getByRole('combobox',{name,exact:true});
    for(const name of ['Регион','Город']){
      await combo(name).tap();
      await combo(name).fill('мос');
      assert.equal(await find('.filter-picker-options input').count(),0);
      await page.getByRole('option',{name:'Москва',exact:true}).tap();
      assert.equal(await combo(name).inputValue(),'Москва')
    }
    await find('.reset-filter').click();
    await find('.filter-done').click();
    await action('event','park-run');
    await action('register');
    await field('fullName').fill('Личная заявка');
    await trigger('forWard').tap();
    const active=find('.filter-option[aria-pressed=true]');
    assert.equal(await active.innerText(),'Себя');
    const inset=await active.evaluate(el=>el.getBoundingClientRect().right-el.querySelector('svg').getBoundingClientRect().right);
    assert.ok(inset>=14);
    await button('Подопечного').tap();
    assert.equal(await field('fullName').inputValue(),'');
    await field('fullName').fill('Тест Подопечный');
    await field('birthDate').pressSequentially('29022024');
    assert.equal(await field('birthDate').inputValue(),'29.02.2024');
    await button(/Открыть календарь · Дата рождения/).click();
    await find('.month-title').click();
    await button('2020').click();
    await button('фев').click();
    await find('.date-dialog-grid button').last().click();
    assert.equal(await field('birthDate').inputValue(),'29.02.2020');
    await choose('forWard',/^Себя$/);
    assert.equal(await field('fullName').inputValue(),'Личная заявка');
    await choose('forWard',/^Подопечного$/);
    assert.equal(await field('birthDate').inputValue(),'29.02.2020');
    assert.equal(await field('fullName').inputValue(),'Тест Подопечный');
    assert.equal(await find('select,input[type=date]').count(),0);

    await action('home','profile');
    await action('manage');
    await action('event-form');
    await field('title').fill('Контрольный старт');
    await trigger('sport').tap();
    const search=trigger('sport'),icon=search.locator('..').locator('svg');
    assert.equal(await find('.filter-option').last().innerText(),'Другой спорт');
    assert.equal(await icon.evaluate(el=>getComputedStyle(el).transform),'none');
    await search.fill('ЛЕГКАЯ');
    await page.getByRole('option',{name:'Лёгкая атлетика',exact:true}).tap();
    assert.equal(await field('sport').inputValue(),'Лёгкая атлетика');
    await trigger('region').tap();
    assert.equal(await trigger('region').getAttribute('aria-expanded'),'true');
    await trigger('region').press('Escape');
    await search.fill('Футгольф');
    await search.press('Enter');
    await search.tap();
    assert.equal(await search.inputValue(),'Футгольф');
    await button('Очистить поиск · Вид спорта').tap();
    assert.equal(await search.getAttribute('aria-expanded'),'true');
    await search.fill('Другой запрос');
    await search.press('Escape');
    assert.equal(await field('sport').inputValue(),'Футгольф');
    await field('venue').fill('Стадион');
    const year=new Date().getFullYear()+2;
    await field('startDate').fill('1206'+year);
    await field('deadline').fill('1306'+year);
    const editor=find('.description-body');
    await editor.tap();
    const checkMarks=async expected=>{
      const active=await find('.text-tools button[aria-pressed=true]').allTextContents();
      assert.deepEqual(active,expected)
    };
    for(const style of ['Жирный','Курсив']){
      await button(style).tap();await checkMarks([style]);
      await button(style).tap();await checkMarks([])
    }
    await button('Жирный').tap();
    await button('Курсив').tap();
    await page.keyboard.insertText('Раз');
    await button('Жирный').tap();await checkMarks(['Курсив']);
    await button('Курсив').tap();await checkMarks([]);
    await page.keyboard.insertText('Два');
    assert.equal(await field('description').inputValue(),'<b><i>Раз</i></b>Два');
    await editor.fill(''); await editor.fill('Мобильная проверка');
    await editor.evaluate(el=>window.getSelection().selectAllChildren(el));
    await button('Жирный').tap();
    await button('Курсив').tap();
    await button('Ссылка').tap();
    await find('.link-dialog input[type=url]').fill('https://example.org/rules');
    await button('Вставить ссылку').tap();
    assert.equal(await editor.innerText(),'Мобильная проверка');
    assert.equal(await button('Ссылка').getAttribute('aria-pressed'),'false');
    await page.keyboard.insertText(' после');
    assert.equal(await editor.locator('a').innerText(),'Мобильная проверка');
    assert.equal(await editor.innerText(),'Мобильная проверка после');
    assert.match(await field('description').inputValue(),/<b><i>Мобильная проверка<\/i><\/b>/);
    await button('Сохранить черновик').click();
    await find('input[name=deadline][aria-invalid=true]').waitFor();
    await field('deadline').fill('1106'+year);
    const details=find('details.extra');
    await details.locator('summary').click();
    await field('documents').fill('Тестовая ссылка');
    assert.ok(await field('review').isChecked());
    await field('documents').fill('');
    assert.ok(!(await field('review').isChecked()));
    await button('+ Добавить категорию').click();
    await details.locator('summary').click();
    await button('Сохранить черновик').click();
    await find('[data-category-field=name][aria-invalid=true]').waitFor();
    await find('[data-category-field=name]').fill('Юниоры');
    await find('[data-category-field=maxAge]').fill('17');
    await find('[data-category-field=price]').fill('0');
    await button('+ Добавить категорию').click();
    await find('[data-category-field=name]').fill('Взрослые');
    await find('[data-category-field=minAge]').fill('18');
    await find('[data-category-field=minWeight]').fill('50');
    await button('Сохранить черновик').click();
    await screen('manage-event');
    await action('event-form');
    assert.equal(await editor.locator('a').innerText(),'Мобильная проверка');
    assert.ok(await button('Сохранить черновик').isDisabled());
    await action('back');
    await action('publish');
    await action('event');
    const link=find('.content-section .rich a');
    assert.equal(await link.getAttribute('href'),'https://example.org/rules');
    assert.deepEqual(await link.evaluate(el=>[getComputedStyle(el).fontWeight,getComputedStyle(el).fontStyle]),['700','italic']);
    await action('register');
    await choose('forWard',/^Подопечного$/);
    await field('fullName').fill('Тест Юниор');
    await field('email').fill('junior@example.org');
    await field('phone').fill('+79995550001');
    await field('birthDate').fill('0101'+(year-12));
    assert.equal(await field('weight').count(),0);
    await choose('category',/^Юниоры/);
    await button('Отправить заявку').click();
    await screen('application');
    assert.equal(await find('[data-action=pay]').count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await action('home','calendar');
    await find('.filter-toggle').tap();
    await combo('Вид спорта').fill('футго');
    await combo('Вид спорта').press('Enter');
    await find('.filter-done').tap();
    assert.equal(await find('.catalog [data-action=event]').count(),1);
    assert.ok(await find('.catalog').getByText('Контрольный старт',{exact:true}).isVisible());
    assert.deepEqual(errors,[]);
    console.log(engine+' · Фильтры, описание, свой спорт, даты, категории и заявка проверены');
  }finally{await browser.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1});
