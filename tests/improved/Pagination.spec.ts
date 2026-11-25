import {test,expect} from '@playwright/test'

test('Pagination flow',async function({page}){

    await page.goto('https://www.testmuai.com/selenium-playground/table-sort-search-demo/');
    await page.waitForLoadState('networkidle');

    while(true){

        const nextbtn=  page.locator('#example_next');
         const btnClass = await nextbtn.getAttribute('class');
        if(btnClass?.includes('disabled')){
            break;
        }else{

            await nextbtn.click();
        }
    }

})