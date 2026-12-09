import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

let allatmenhely = [];

const loadData = async () => {
  const valasz = await fetch("http://localhost:3000/allatmenhely");
  allatmenhely = await valasz.json();
};

let tablazatGeneralas = () => {
  let tablazat = document.getElementById("app");
  tablazat.innerHTML = "";
  let table = document.createElement("table");
  let trHead = document.createElement("tr");
  let fejlec = ["Neve", "Életkor", "Örökbefogadható", "Állatfaj", "Oltott", "Törlés"];

  fejlec.forEach(element => {
    let th = document.createElement("th");
    th.textContent = element;
    trHead.appendChild(th);
  });
  table.appendChild(trHead);

  allatmenhely.forEach(allat => {
    let jelenlegi_allat = [
      allat.allatNeve,
      allat.eletkor,
      allat.orokbefogadhato ? "igen" : "nem",
      allat.allatfaj,
      allat.oltott ? "igen" : "nem"
    ];
    let tr = document.createElement("tr");

    jelenlegi_allat.forEach((adat, index) => {
      let td = document.createElement("td");
      td.textContent = adat;

      if (index == 1) {
        let kor = Number(adat);

        if (kor < 2) {
          td.style.color = "green";
        } else if (kor >= 2 && kor <= 6) {
          td.style.color = "blue";
        } else {
          td.style.color = "brown";
        }
      }

      tr.appendChild(td);
    });

    let tdButton = document.createElement("td");
    let button = document.createElement("button");
    button.textContent = "🗑️";
    button.addEventListener("click", async () => {
      const biztos = confirm(`Biztosan törölni szeretnéd: ${allat.allatNeve}?`);

      if (!biztos) {
        return;
      }

      await fetch("http://localhost:3000/allatmenhely/" + allat.id, {
        method: "DELETE",
      });
      await loadData();
      tablazatGeneralas();
      statisztika();
    });

    tdButton.appendChild(button);
    tr.appendChild(tdButton);
    table.appendChild(tr);
  });

  tablazat.appendChild(table);
};

let validalas = (ujratoltes) => {
  ujratoltes.preventDefault()
  let allatNeve = document.getElementById("allatneve").value
  let eletkor = Number(document.getElementById("eletkor").value)
  let allatfaj = document.getElementById("allatfaj").value

  let allatneveHiba = document.getElementById("allatneveHiba")
  let eletkorHiba = document.getElementById("eletkorHiba")
  let allatfajHiba = document.getElementById("allatfajHiba")

  let hiba = false

  if (allatNeve.trim().length == 0) {
    allatneveHiba.innerHTML = '<span style="color: red; font-weight: bold;">Add meg a nevét!</span>'
    hiba = true
  }
  else {
    allatneveHiba.innerHTML = ""
  }

  if (eletkor == null || eletkor <= 0) {
    eletkorHiba.innerHTML = '<span style="color: red; font-weight: bold;">Érvényes számot adj meg!</span>'
    hiba = true
  }
  else {
    eletkorHiba.innerHTML = ""
  }

  if (allatfaj.trim().length == 0) {
    allatfajHiba.innerHTML = '<span style="color: red; font-weight: bold;">Add meg a fajtáját!</span>'
    hiba = true

  }
  else {
    allatfajHiba.innerHTML = ""
  }

  if (!hiba) {
    felvetel()
  }
}

let statisztika = () => {
  let stat = document.getElementById("stat");

  let osszes = allatmenhely.length;
  let orokbefogadhatoDarab = 0;
  let oltottDarab = 0;
  let kor = 0;

  allatmenhely.forEach(allat => {
    if (allat.orokbefogadhato) {
      orokbefogadhatoDarab++;
    }
    if (allat.oltott) {
      oltottDarab++;
    }
    kor += Number(allat.eletkor);
  });

  let atlagKor = osszes > 0 ? (kor / osszes).toFixed(1) : 0;

  stat.innerHTML = `
    <p>Összes állat: ${osszes} db</p>
    <p>Örökbefogadható: ${orokbefogadhatoDarab} db</p>
    <p>Oltott: ${oltottDarab} db</p>
    <p>Átlagéletkor: ${atlagKor} év</p>
    <p>Életkorok összege: ${kor} év</p>
  `;
}

let felvetel = async () => {
  let allatNeve = document.getElementById("allatneve").value
  let eletkor = Number(document.getElementById("eletkor").value)
  let orokbefogadhato = document.getElementById("orokbefogadhato").checked
  let allatfaj = document.getElementById("allatfaj").value
  let oltott = document.getElementById("oltott").checked

  let ujAllat = {
    allatNeve: allatNeve,
    eletkor: eletkor,
    orokbefogadhato: orokbefogadhato,
    allatfaj: allatfaj,
    oltott: oltott
  }

  const valasz = await fetch("http://localhost:3000/allatmenhely", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(ujAllat),
  });
  await loadData();
  tablazatGeneralas();
  statisztika()
  document.getElementById('form').reset();
}

const init = async () => {
  document.getElementById("felvetel").addEventListener("click", validalas)
  await loadData();
  tablazatGeneralas();
  statisztika()
};

document.addEventListener("DOMContentLoaded", init)