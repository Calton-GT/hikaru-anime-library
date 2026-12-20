const {test,expect}=require('@playwright/test');
for(const [path,endpoint,empty]of[['/library','library','Библиотека пока пуста'],['/reviews','reviews','Отзывов и оценок пока нет'],['/collections','collections','Подборок пока нет']]){
 test(`${endpoint}: loading, empty, error and privacy gate`,async({page})=>{
  await page.route('**/api/auth/me',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({user:{id:'test-ui-fixture',name:'UI fixture',email:'fixture@example.test'}})}));
  await page.route(`**/api/${endpoint}`,async route=>{await new Promise(r=>setTimeout(r,400));await route.fulfill({contentType:'application/json',body:JSON.stringify({items:[],ratings:[]})})});
  await page.goto(path);await expect(page.getByText('Загружаем данные…').first()).toBeVisible();await expect(page.getByText(empty,{exact:true})).toBeVisible();
  await page.unroute(`**/api/${endpoint}`);await page.route(`**/api/${endpoint}`,route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Искусственная ошибка теста'})}));await page.reload();await expect(page.getByText('Не удалось загрузить раздел')).toBeVisible();
  await page.unroute('**/api/auth/me');await page.route('**/api/auth/me',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({user:null})}));await page.reload();await expect(page.getByRole('heading',{name:'Личный раздел'})).toBeVisible();
 });
}
