const base = require('@playwright/test');
const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors=[];
    page.on('pageerror', error=>errors.push(error.message));
    await use(page);
    base.expect(errors, '브라우저 런타임 오류').toEqual([]);
  },
});
module.exports={test,expect:base.expect};
