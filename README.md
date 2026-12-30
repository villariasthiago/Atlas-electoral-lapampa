<div align="center">

# 🗳️ Atlas de La Pampa

### Elecciones, cargos y patrimonio declarado, en un solo lugar

<br>

<a href="https://villariasthiago.github.io/Atlas-electoral-lapampa/">
  <img src="https://img.shields.io/badge/%E2%96%B6%20%20ABRIR%20EL%20ATLAS-1983%E2%80%932023-7c3aed?style=for-the-badge&labelColor=1e1b4b" alt="Abrir el Atlas Electoral de La Pampa" height="56">
</a>

<br><br>

**👆 Hacé click y explorá los datos, sin instalar nada 👆**

<br>

![Elecciones](https://img.shields.io/badge/elecciones-11-7c3aed?style=flat-square)
![Años](https://img.shields.io/badge/a%C3%B1os-1983%E2%80%932023-2563eb?style=flat-square)
![Municipios](https://img.shields.io/badge/municipios-80-16a34a?style=flat-square)
![Fuente](https://img.shields.io/badge/fuentes-Tribunal%20Electoral%20y%20Bolet%C3%ADn%20Oficial-f59e0b?style=flat-square)
![Hecho con](https://img.shields.io/badge/hecho%20con-HTML%20%2B%20React-ec4899?style=flat-square)

</div>

---

## ✨ ¿Qué es?

Un atlas interactivo de La Pampa que reúne:

- los **escrutinios definitivos de 1983 a 2023**: once elecciones y 80 localidades, con gobernador, diputados provinciales, intendentes, concejales y jueces de paz;
- los **cargos del Estado provincial de 2000 a 2026**, reconstruidos con el Boletín Oficial;
- el **patrimonio declarado** para el período 2025.

Es un **proyecto creado por mí, Thiago Villarías**, para ver de un vistazo cómo cambió el mapa político de la provincia, quién ocupó cada cargo y con qué votos.

## 🧭 Qué podés hacer

| | |
|---|---|
| 🗳️ **Elecciones** | Evolución desde 1983, resultados por año y cargo, ganadores por localidad, internas de 2019 y 2023 y simulador 2027. Cada lista figura con el nombre que tuvo en su momento. |
| 🌳 **Organigrama** | Un árbol por gestión para ver quién ocupa cada cargo y desde cuándo. |
| 🧑‍💼 **Trayectorias** | Quiénes suman más años en cargos ganados por voto o designados, separados por poder, con una ficha por persona. Se puede buscar por apellido, tipo de cargo, lugar u organismo e inicial, y ordenar en los dos sentidos. |
| 📄 **Patrimonio** | Declaraciones juradas del período 2025, por organismo y cargo. |

Tiene modo claro y oscuro.

## 🎨 Cómo se leen los datos

- **Por qué los cargos empiezan en 2000:** el Boletín Oficial está en línea desde junio de ese año, y las declaraciones juradas se publican desde el período 2003. De los años anteriores no se encontraron documentos en línea sobre ministros ni segundas líneas.
- Los años en cargos del Estado son un **mínimo**: solo cuentan los que tienen respaldo en una fuente.
- Si un cargo ganado por voto también figura en una declaración jurada, se muestra **una sola vez**, con el dato del acta.
- Las actas de 1983 a 2003 son manuscritas y se transcribieron a mano, así que puede haber cifras o apellidos de lectura dudosa.
- El patrimonio es el que declaró cada persona, sin auditar.
- Cada sección tiene un botón **Fuentes y lectura** con el detalle.

## 🛠️ Cómo está hecho

Una sola página (`index.html`) hecha con React, con los datos y la tipografía incluidos en el archivo. Funciona sin servidor. El código fuente está en la carpeta `fuente`, y `fuente/build.py` lo compila.

## 👋 Más proyectos

<div align="center">

<a href="https://villariasthiago.github.io/e-portfolio/#inicio">
  <img src="https://img.shields.io/badge/%F0%9F%8C%90%20%20Mi%20portafolio-ver%20otros%20proyectos-ec4899?style=for-the-badge&labelColor=1e1b4b" alt="Mi portafolio">
</a>

</div>
