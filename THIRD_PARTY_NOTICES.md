# Third-party notices

Vue3 Print Template Studio is distributed under the MIT license. Its designer, preview and browser printing use [vue-plugin-hiprint](https://github.com/CcSimple/vue-plugin-hiprint) 0.0.62. Vite bundles the original engine and its print-lock stylesheet. The package declares its runtime libraries directly, including jQuery, JsBarcode, bwip-js, socket.io-client, canvg and jsPDF. The development build overrides the upstream jsPDF dependency to use the same major version as the published runtime.

Element Plus provides UI controls and CSS. @element-plus/icons-vue provides the icons. CodeMirror powers the JSON editor. FileSaver.js handles downloads. See package-lock.json for resolved versions. External packages retain their respective license notices.

## jQuery Hiprint

The [upstream notice](https://github.com/CcSimple/vue-plugin-hiprint#开源使用说明) identifies the underlying jQuery Hiprint 2.5.4 engine as copyright (c) 2016–2021 www.hinnn.com, available under LGPL or a commercial license. The upstream notice does not specify a particular LGPL version. See the [GNU LGPL text and previous versions](https://www.gnu.org/licenses/lgpl.html). Direct inquiries about other licensing terms to hinnn.com@gmail.com.

The [source revision published with vue-plugin-hiprint 0.0.62](https://github.com/CcSimple/vue-plugin-hiprint/tree/5db47958200b51c13bdf52d2aa85fc500f81e19c) is referenced by the npm package. The engine is bundled separately from the Vue components without patching its source. To rebuild with an alternative compatible engine, install the project dependencies with `npm ci`, replace the `vue-plugin-hiprint` package with your build, and run `npm run build`. The adapter lives in `src/printTemplate/hiprint.js`.

## Bundled MIT notices

Copyright (c) 2021 CcSimple

Copyright (c) 2020-PRESENT Element Plus

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
