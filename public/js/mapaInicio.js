/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/js/mapaInicio.js":
/*!******************************!*\
  !*** ./src/js/mapaInicio.js ***!
  \******************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

eval("{__webpack_require__.r(__webpack_exports__);\n(function(){\r\n    const lat = -34.5433618;\r\n    const lng = -58.4712332;\r\n    const mapa = L.map('mapa_inicio').setView([lat, lng ], 16);\r\n\r\n    let markers = L.featureGroup().addTo(mapa);\r\n\r\n    let propiedades = [];\r\n\r\n    //Filtros\r\n    const filtros = {\r\n        categoria: '',\r\n        precio: ''\r\n    }\r\n\r\n    const categoriasSelect = document.querySelector('#categorias');\r\n    const preciosSelect = document.querySelector('#precios');\r\n\r\n\r\n\r\n    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {\r\n    attribution: '&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors'\r\n    }).addTo(mapa);\r\n\r\n\r\n    //Filtrado de Categorías y Precios\r\n    categoriasSelect.addEventListener('change', e => {\r\n        filtros.categoria = +e.target.value;\r\n        filtrarPropiedades();\r\n        // obtenerPropiedades();\r\n    });\r\n\r\n    preciosSelect.addEventListener('change', e => {\r\n        filtros.precio = +e.target.value;\r\n        filtrarPropiedades();\r\n        // obtenerPropiedades();\r\n    });\r\n\r\n    \r\n    const obtenerPropiedades = async () => {\r\n        try {\r\n            const url = '/api/propiedades';\r\n            const respuesta = await fetch(url);\r\n            propiedades = await respuesta.json();\r\n\r\n            mostarPropiedades(propiedades);\r\n        } catch (error) {\r\n            console.log('Error al obtener propiedades:', error);\r\n        }\r\n    }\r\n\r\n    const mostarPropiedades = (propiedades) => {\r\n        propiedades.forEach( propiedad => {\r\n            //Agregar Los pines\r\n            const marker = new L.marker([propiedad?.lat, propiedad?.lng],{\r\n                autoPan: true\r\n            })\r\n            .addTo(mapa)\r\n            .bindPopup(\r\n                `<strong>${propiedad?.titulo}</strong><br>\r\n                <div class=\"text-indigo-600 my-0\">Categoría: ${propiedad?.categoria.nombre}</div><br>\r\n                <div class=\"my-0\">Precio: ${propiedad?.precio.nombre}</div>\r\n                <a href=\"/propiedades/${propiedad?.id}\" class=\"bg-indigo-600 block p-2 text-center font-bold uppercase text-white\">Ver Propiedad</a>`\r\n            )\r\n                \r\n            markers.addLayer(marker)\r\n        });\r\n    }\r\n\r\n    const filtrarPropiedades = async () => {\r\n        const resultado = propiedades.filter( propiedad => {\r\n            return (filtros.categoria ? propiedad.categoriaId === filtros.categoria : propiedad)  \r\n                && (filtros.precio ? propiedad.precioId === filtros.precio: propiedad);\r\n        });\r\n        //console.log(resultado);\r\n\r\n        //Limpiar los markers\r\n        markers.clearLayers();\r\n\r\n        mostarPropiedades(resultado);\r\n    }\r\n\r\n    obtenerPropiedades();\r\n})();\r\n\n\n//# sourceURL=webpack://bienesraices_mvc/./src/js/mapaInicio.js?\n}");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The require scope
/******/ 	var __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = {};
/******/ 	__webpack_modules__["./src/js/mapaInicio.js"](0, __webpack_exports__, __webpack_require__);
/******/ 	
/******/ })()
;