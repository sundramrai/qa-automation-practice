import {test,expect} from '@playwright/test'

test('Pagination flow',async function({page}){

    // Skip before opening the page, so a slow or blocked site on CI cannot fail the test.
    test.skip(!!process.env.CI, 'Blogspot serves a different page to GitHub runners');

    await page.goto('https://testautomationpractice.blogspot.com/p/playwrightpractice.html');
    await page.waitForLoadState('networkidle');
   
   const pages= page.locator('#pagination li a');
   const pagecount=await pages.count();

   for(let i=1; i < pagecount ;i++){

    await pages.nth(i).click();
   }


})