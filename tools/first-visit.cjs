// Dismiss the actual greeting on startup and on later reloads in gameplay tests.
// welcome-test.cjs exercises both dialogs directly without this helper.
module.exports=async page=>{
 const returning=page.locator('#arrival.returning[open]')
 const confirm=()=>page.locator('#arrivalEnter').click()
 await page.removeLocatorHandler(returning)
 await page.locator('#bakeryLoad').waitFor({state:'hidden'})
 if(await page.locator('#arrival[open]').count())await confirm()
 await page.addLocatorHandler(returning,confirm)
 const entry=page.locator('#togetherWelcome[open] #promiseLogin')
 await page.removeLocatorHandler(entry)
 if(await entry.isVisible())await entry.click()
 await page.addLocatorHandler(entry,()=>entry.click())
}
