// Complete the real first-visit prompt in mobile and desktop regression tests.
// Returning profiles and older builds skip this one-time interaction.
module.exports=async page=>{
 await page.locator('#bakeryLoad').waitFor({state:'hidden'})
 if(await page.locator('#arrival[open]').count())await page.locator('#arrivalEnter').click()
}
