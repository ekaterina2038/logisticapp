const OWN_COMPANY_NAME = "ООО МебельСтрой";

const KEYS = {
    requests: "tm_requests",
    drivers: "tm_drivers",
    vehicles: "tm_vehicles",
    customers: "tm_customers",
    carriers: "tm_carriers"
};

const defaultDrivers = [
    { name: "Иван Петров", phone: "+7 900 111-22-33", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { name: "Алексей Смирнов", phone: "+7 900 444-55-66", status: "Занят", carrier: OWN_COMPANY_NAME }
];

const defaultVehicles = [
    { number: "A101AA 77", type: "Газон NEXT", capacity: "5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "A102AA 77", type: "Газон NEXT", capacity: "5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "A103AA 77", type: "Газон NEXT", capacity: "5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "A104AA 77", type: "Газон NEXT", capacity: "5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "A105AA 77", type: "Газон NEXT", capacity: "5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "B201BB 77", type: "Газель", capacity: "1.5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "B202BB 77", type: "Газель", capacity: "1.5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "B203BB 77", type: "Газель", capacity: "1.5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "B204BB 77", type: "Газель", capacity: "1.5 т", status: "Свободен", carrier: OWN_COMPANY_NAME },
    { number: "B205BB 77", type: "Газель", capacity: "1.5 т", status: "Свободен", carrier: OWN_COMPANY_NAME }
];

const defaultCustomers = [
    {
        name: "ООО ТрансЛогика",
        inn: "7701001001",
        kpp: "770101001",
        legalAddress: "г. Москва, ул. Лесная, д. 10",
        bankDetails: "р/с 40702810..., БИК 044525225, к/с 30101810...",
        managerName: "Елена Ковалева",
        managerPhone: "+7 900 222-33-44",
        managerEmail: "manager@translogic.ru"
    },
    {
        name: "ООО Интерьер Плюс",
        inn: "7702002002",
        kpp: "770201001",
        legalAddress: "г. Казань, ул. Промышленная, д. 5",
        bankDetails: "р/с 40702810..., БИК 044525225, к/с 30101810...",
        managerName: "Олег Иванов",
        managerPhone: "+7 900 333-44-55",
        managerEmail: "logistics@interierplus.ru"
    }
];

const defaultCarriers = [
    {
        name: OWN_COMPANY_NAME,
        inn: "7703003003",
        kpp: "770301001",
        legalAddress: "г. Нижний Новгород, ул. Мебельная, д. 7",
        bankDetails: "р/с 40702810..., БИК 044525225, к/с 30101810...",
        managerName: "Марина Орлова",
        managerPhone: "+7 900 555-66-77",
        managerEmail: "logistic@translogika.ru",
        ownership: "Собственный"
    },
    {
        name: "ООО Вектор Транс",
        inn: "7711001100",
        kpp: "771101001",
        legalAddress: "г. Самара, ул. Транспортная, д. 12",
        bankDetails: "р/с 40702810..., БИК 044525225, к/с 30101810...",
        managerName: "Сергей Никитин",
        managerPhone: "+7 900 666-77-88",
        managerEmail: "info@vectortrans.ru",
        ownership: "Внешний"
    },
    {
        name: "ООО ГрузСервис",
        inn: "7712001200",
        kpp: "771201001",
        legalAddress: "г. Саратов, пр. Логистический, д. 3",
        bankDetails: "р/с 40702810..., БИК 044525225, к/с 30101810...",
        managerName: "Анна Федорова",
        managerPhone: "+7 900 777-88-99",
        managerEmail: "sales@gruzservice.ru",
        ownership: "Внешний"
    }
];

let requests = load(KEYS.requests, []);
let drivers = load(KEYS.drivers, defaultDrivers);
let vehicles = load(KEYS.vehicles, defaultVehicles);
let customers = load(KEYS.customers, defaultCustomers);
let carriers = load(KEYS.carriers, defaultCarriers);

let requestEditIndex = null;
let driverEditIndex = null;
let vehicleEditIndex = null;
let customerEditIndex = null;
let carrierEditIndex = null;

let driverOldName = "";
let vehicleOldNumber = "";
let customerOldName = "";
let carrierOldName = "";

function mergeDefaults(savedArray, defaultArray, keyField) {
    const map = new Map(savedArray.map(item => [item[keyField], item]));

    for (const item of defaultArray) {
        if (!map.has(item[keyField])) {
            map.set(item[keyField], item);
        }
    }

    return Array.from(map.values());
}

carriers = mergeDefaults(carriers, defaultCarriers, "name");
drivers = mergeDefaults(drivers, defaultDrivers, "name");
vehicles = mergeDefaults(vehicles, defaultVehicles, "number");

drivers = drivers.map(d => ({ ...d, carrier: d.carrier || OWN_COMPANY_NAME }));
vehicles = vehicles.map(v => ({ ...v, carrier: v.carrier || OWN_COMPANY_NAME }));

migrateRequestsData();

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function load(key, fallback) {
    const raw = localStorage.getItem(key);

    if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return clone(fallback);
    }

    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : clone(fallback);
    } catch {
        return clone(fallback);
    }
}

function save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function refreshStorage() {
    save(KEYS.requests, requests);
    save(KEYS.drivers, drivers);
    save(KEYS.vehicles, vehicles);
    save(KEYS.customers, customers);
    save(KEYS.carriers, carriers);
}

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function parseTons(value) {
    const match = String(value).replace(",", ".").match(/(\d+(\.\d+)?)/);
    return match ? Number(match[1]) : NaN;
}

let locationTargetInputId = null;
let requestDetailsIndex = null;

function cloneAddress(address) {
    return {
        country: address?.country || "",
        region: address?.region || "",
        district: address?.district || "",
        city: address?.city || "",
        street: address?.street || "",
        house: address?.house || ""
    };
}

function formatAddressFull(address) {
    const a = cloneAddress(address);
    return [a.country, a.region, a.district, a.city, a.street, a.house]
        .map(v => String(v).trim())
        .filter(Boolean)
        .join(", ") || "—";
}

function setAddressToField(inputId, address) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const safeAddress = cloneAddress(address);
    input.value = safeAddress.city || "";
    input.dataset.address = JSON.stringify(safeAddress);
}

function getAddressFromField(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return cloneAddress();

    try {
        if (input.dataset.address) {
            return cloneAddress(JSON.parse(input.dataset.address));
        }
    } catch {

    }

    return cloneAddress({ city: input.value.trim() });
}

function bindAddressField(inputId) {
    const input = document.getElementById(inputId);
    if (!input || input.dataset.bound) return;

    input.readOnly = true;
    input.classList.add("clickable-field");
    input.addEventListener("click", () => openLocationModal(inputId));
    input.dataset.bound = "1";
}

function openLocationModal(targetInputId) {
    locationTargetInputId = targetInputId;

    const target = document.getElementById(targetInputId);
    const current = target?.dataset.address
        ? cloneAddress(JSON.parse(target.dataset.address))
        : cloneAddress({ city: target?.value || "" });

    document.getElementById("locationTargetId").value = targetInputId;
    document.getElementById("locationModalTitle").textContent =
        targetInputId === "from" ? "Пункт отправления" :
        targetInputId === "to" ? "Пункт назначения" :
        "Подробный адрес";

    document.getElementById("locationCountry").value = current.country;
    document.getElementById("locationRegion").value = current.region;
    document.getElementById("locationDistrict").value = current.district;
    document.getElementById("locationCity").value = current.city;
    document.getElementById("locationStreet").value = current.street;
    document.getElementById("locationHouse").value = current.house;

    document.getElementById("locationModal").classList.remove("hidden");
}

function closeLocationModal() {
    document.getElementById("locationModal").classList.add("hidden");
    locationTargetInputId = null;
}

function saveLocationModal() {
    const city = document.getElementById("locationCity").value.trim();

    if (!city) {
        alert("Нужно указать город.");
        return;
    }

    const address = {
        country: document.getElementById("locationCountry").value.trim(),
        region: document.getElementById("locationRegion").value.trim(),
        district: document.getElementById("locationDistrict").value.trim(),
        city,
        street: document.getElementById("locationStreet").value.trim(),
        house: document.getElementById("locationHouse").value.trim()
    };

    if (locationTargetInputId) {
        setAddressToField(locationTargetInputId, address);
    }

    closeLocationModal();
}

function formatCargoInfo(req) {
    const cargoName = escapeHtml(req.cargoName || "—");
    const cargoWeight = escapeHtml(req.cargoWeight || "—");
    const transportCost = escapeHtml(req.transportCost || "—");
    return `${cargoName}<br>${cargoWeight} т<br>${transportCost} ₽`;
}

function statusOptions(selected) {
    const statuses = ["Без статуса", "Заказ принят", "В работе", "Выполнена", "Отмена заказа"];
    return statuses.map(s => `<option value="${s}" ${s === selected ? "selected" : ""}>${s}</option>`).join("");
}

function splitDateTime(value) {
    const text = String(value || "").trim();
    if (!text) return { date: "", time: "" };

    const parts = text.split(" ");
    return {
        date: parts[0] || "",
        time: parts[1] || ""
    };
}

function combineDateTime(dateValue, timeValue) {
    if (!dateValue) return "";
    return timeValue ? `${dateValue} ${timeValue}` : dateValue;
}

function formatDateTime(value) {
    const { date, time } = splitDateTime(value);

    if (!date) return "—";

    const [year, month, day] = date.split("-");
    const prettyDate = day && month && year ? `${day}.${month}.${year}` : date;

    return time ? `${prettyDate} ${time}` : prettyDate;
}

function formatCargoInfo(req) {
    const cargoName = escapeHtml(req.cargoName || "—");
    const cargoWeight = escapeHtml(req.cargoWeight || "—");
    const transportCost = escapeHtml(req.transportCost || "—");

    return `${cargoName}<br>${cargoWeight} т<br>${transportCost} ₽`;
}

function migrateRequestsData() {
    requests = requests.map(req => ({
        ...req,
        departureDateTime: req.departureDateTime || combineDateTime(req.departureDate, req.departureTime),
        arrivalDateTime: req.arrivalDateTime || combineDateTime(req.arrivalDate, req.arrivalTime)
    }));
}

function requestClass(status) {
    switch (status) {
        case "Заказ принят":
            return "accepted";
        case "В работе":
            return "in-progress";
        case "Выполнена":
            return "done";
        case "Отмена заказа":
            return "cancelled";
        default:
            return "none";
    }
}

function personClass(status) {
    return status === "Свободен" ? "free" : "busy";
}

function fillRequestSelects() {
    const carrierSelect = document.getElementById("carrier");
    const driverSelect = document.getElementById("driver");
    const vehicleSelect = document.getElementById("vehicle");
    const customerSelect = document.getElementById("customer");

    const selectedCarrier = carrierSelect?.value || OWN_COMPANY_NAME;

    if (carrierSelect) {
        carrierSelect.innerHTML = carriers.length
            ? carriers.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("")
            : `<option value="${escapeHtml(OWN_COMPANY_NAME)}">${escapeHtml(OWN_COMPANY_NAME)}</option>`;

        carrierSelect.value = selectedCarrier;
    }

    const carrierDrivers = getDriversByCarrier(selectedCarrier);
    const carrierVehicles = getVehiclesByCarrier(selectedCarrier);

    if (driverSelect) {
        driverSelect.innerHTML = carrierDrivers.length
            ? carrierDrivers.map(d => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`).join("")
            : `<option value="">Нет водителей у выбранного перевозчика</option>`;
    }

    if (vehicleSelect) {
        vehicleSelect.innerHTML = carrierVehicles.length
            ? carrierVehicles.map(v => `<option value="${escapeHtml(v.number)}">${escapeHtml(v.number)} — ${escapeHtml(v.type)}</option>`).join("")
            : `<option value="">Нет транспорта у выбранного перевозчика</option>`;
    }

    if (customerSelect) {
        customerSelect.innerHTML = customers.length
            ? customers.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("")
            : `<option value="">Нет заказчиков</option>`;
    }

    if (carrierSelect && !carrierSelect.dataset.bound) {
        carrierSelect.addEventListener("change", () => {
            fillRequestSelects();
        });
        carrierSelect.dataset.bound = "1";
    }
}
function initDashboard() {
    const totalRequests = document.getElementById("totalRequests");
    const inProgressCount = document.getElementById("inProgressCount");
    const doneCount = document.getElementById("doneCount");
    const cancelledCount = document.getElementById("cancelledCount");
    const driversCount = document.getElementById("driversCount");
    const vehiclesCount = document.getElementById("vehiclesCount");
    const recentTable = document.getElementById("recentRequestsTable");

    if (totalRequests) totalRequests.textContent = requests.length;
    if (inProgressCount) inProgressCount.textContent = requests.filter(r => r.status === "В работе").length;
    if (doneCount) doneCount.textContent = requests.filter(r => r.status === "Выполнена").length;
    if (cancelledCount) cancelledCount.textContent = requests.filter(r => r.status === "Отмена заказа").length;
    if (driversCount) driversCount.textContent = drivers.length;
    if (vehiclesCount) vehiclesCount.textContent = vehicles.length;
    if (recentTable) {
    const recent = [...requests].slice(-5).reverse();

    recentTable.innerHTML = recent.length
        ? recent.map(req => `
            <tr>
                <td>${escapeHtml(formatDateTime(req.departureDateTime))}</td>
                <td>${escapeHtml(formatDateTime(req.arrivalDateTime))}</td>
                <td>${escapeHtml(req.carrier || "—")}</td>
                <td>${escapeHtml(req.driver || "—")}</td>
                <td>${escapeHtml(req.vehicle || "—")}</td>
                <td>${escapeHtml(req.customer || "—")}</td>
                <td class="compact-cell">${formatCargoInfo(req)}</td>
                <td><span class="status ${requestClass(req.status)}">${escapeHtml(req.status)}</span></td>
            </tr>
        `).join("")
        : `<tr><td colspan="8" class="empty-state">Пока нет заявок</td></tr>`;
}
}

function getVisibleRequests() {
    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    const search = (searchInput?.value || "").trim().toLowerCase();
    const statusValue = statusFilter?.value || "Все";

    return requests
        .map((req, index) => ({ req, index }))
        .filter(({ req }) => {
            const text = `${req.departureDateTime || ""} ${req.arrivalDateTime || ""} ${req.from || ""} ${req.to || ""} ${req.cargoName || ""} ${req.cargoWeight || ""} ${req.transportCost || ""} ${req.carrier || ""} ${req.driver || ""} ${req.vehicle || ""} ${req.customer || ""} ${req.status || ""}`.toLowerCase();
            const bySearch = text.includes(search);
            const byStatus = statusValue === "Все" || req.status === statusValue;
            return bySearch && byStatus;
        });
}

function renderRequests() {
    const table = document.getElementById("requestsTable");
    if (!table) return;

    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    const search = (searchInput?.value || "").trim().toLowerCase();
    const statusValue = statusFilter?.value || "Все";

    const filtered = requests
        .map((req, index) => ({ req, index }))
        .filter(({ req }) => {
            const text = `
                ${req.departureDateTime || ""}
                ${req.arrivalDateTime || ""}
                ${req.from || ""}
                ${req.to || ""}
                ${req.cargoName || ""}
                ${req.cargoWeight || ""}
                ${req.transportCost || ""}
                ${req.carrier || ""}
                ${req.driver || ""}
                ${req.vehicle || ""}
                ${req.customer || ""}
                ${req.status || ""}
            `.toLowerCase();

            const bySearch = text.includes(search);
            const byStatus = statusValue === "Все" || req.status === statusValue;
            return bySearch && byStatus;
        });

    table.innerHTML = filtered.length
        ? filtered.map(({ req, index }) => `
            <tr class="clickable-row" onclick="openRequestDetailsModal(${index})">
                <td>${escapeHtml(formatDateTime(req.departureDateTime))}</td>
                <td>${escapeHtml(formatDateTime(req.arrivalDateTime))}</td>
                <td>${escapeHtml(req.carrier || "—")}</td>
                <td>${escapeHtml(req.driver || "—")}</td>
                <td>${escapeHtml(req.vehicle || "—")}</td>
                <td>${escapeHtml(req.customer || "—")}</td>
                <td class="compact-cell">${formatCargoInfo(req)}</td>
                <td onclick="event.stopPropagation()">
    <select class="status-inline ${requestClass(req.status || "Без статуса")}" onchange="updateRequestStatus(${index}, this.value)">
        ${statusOptions(req.status || "Без статуса")}
    </select>
</td>
            </tr>
        `).join("")
        : `<tr><td colspan="8" class="empty-state">Ничего не найдено</td></tr>`;

    refreshStorage();
}

function openRequestDetailsModal(index) {
    const req = requests[index];
    if (!req) return;

    requestDetailsIndex = index;

    document.getElementById("requestDetailsContent").innerHTML = `
        <div class="details-grid">
            <div class="detail-item">
                <span>Дата выезда</span>
                <strong>${escapeHtml(formatDateTime(req.departureDateTime))}</strong>
            </div>
            <div class="detail-item">
                <span>Дата прибытия</span>
                <strong>${escapeHtml(formatDateTime(req.arrivalDateTime))}</strong>
            </div>
            <div class="detail-item detail-wide">
                <span>Откуда</span>
                <strong>${escapeHtml(req.from || "—")}</strong>
                <p>${escapeHtml(formatAddressFull(req.originAddress))}</p>
            </div>
            <div class="detail-item detail-wide">
                <span>Куда</span>
                <strong>${escapeHtml(req.to || "—")}</strong>
                <p>${escapeHtml(formatAddressFull(req.destinationAddress))}</p>
            </div>
            <div class="detail-item">
                <span>Перевозчик</span>
                <strong>${escapeHtml(req.carrier || "—")}</strong>
            </div>
            <div class="detail-item">
                <span>Водитель</span>
                <strong>${escapeHtml(req.driver || "—")}</strong>
            </div>
            <div class="detail-item">
                <span>Транспорт</span>
                <strong>${escapeHtml(req.vehicle || "—")}</strong>
            </div>
            <div class="detail-item">
                <span>Заказчик</span>
                <strong>${escapeHtml(req.customer || "—")}</strong>
            </div>
            <div class="detail-item">
                <span>Груз</span>
                <strong>${escapeHtml(req.cargoName || "—")}</strong>
                <p>${escapeHtml(req.cargoWeight || "—")} т / ${escapeHtml(req.transportCost || "—")} ₽</p>
            </div>
            <div class="detail-item">
                <span>Статус</span>
                <strong>${escapeHtml(req.status || "Без статуса")}</strong>
            </div>
        </div>
    `;

    document.getElementById("requestDetailsModal").classList.remove("hidden");
}

function closeRequestDetailsModal() {
    document.getElementById("requestDetailsModal").classList.add("hidden");
    requestDetailsIndex = null;
}

function editRequestFromModal() {
    const req = requests[requestDetailsIndex];
    if (!req) return;

    const dep = splitDateTime(req.departureDateTime);
    const arr = splitDateTime(req.arrivalDateTime);

    document.getElementById("departureDate").value = dep.date;
    document.getElementById("departureTime").value = dep.time;
    document.getElementById("arrivalDate").value = arr.date;
    document.getElementById("arrivalTime").value = arr.time;

    setAddressToField("from", req.originAddress || { city: req.from || "" });
    setAddressToField("to", req.destinationAddress || { city: req.to || "" });

    document.getElementById("cargoName").value = req.cargoName || "";
    document.getElementById("cargoWeight").value = req.cargoWeight || "";
    document.getElementById("transportCost").value = req.transportCost || "";
    document.getElementById("carrier").value = req.carrier || OWN_COMPANY_NAME;

    fillRequestSelects();

    requestEditIndex = requestDetailsIndex;

    document.getElementById("driver").value = req.driver || "";
    document.getElementById("vehicle").value = req.vehicle || "";
    document.getElementById("customer").value = req.customer || "";
    document.getElementById("status").value = req.status || "Без статуса";

    closeRequestDetailsModal();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteRequestFromModal() {
    if (requestDetailsIndex === null) return;
    if (!confirm("Удалить заявку?")) return;

    requests.splice(requestDetailsIndex, 1);
    closeRequestDetailsModal();
    renderRequests();
    initDashboard();
}

function updateRequestStatus(index, newStatus) {
    if (!requests[index]) return;
    requests[index].status = newStatus;
    refreshStorage();
    renderRequests();
    initDashboard();
}

function renderDrivers() {
    const table = document.getElementById("driversTable");
    if (!table) return;

    table.innerHTML = drivers.length
        ? drivers.map((d, index) => `
            <tr>
                <td>${escapeHtml(d.name)}</td>
                <td>${escapeHtml(d.phone || "—")}</td>
                <td>${escapeHtml(d.carrier || OWN_COMPANY_NAME)}</td>
                <td><span class="status ${personClass(d.status)}">${escapeHtml(d.status)}</span></td>
                <td>
                    <button onclick="editDriver(${index})">✏️</button>
                    <button onclick="deleteDriver(${index})">🗑️</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="5" class="empty-state">Список водителей пуст</td></tr>`;

    refreshStorage();
    fillRequestSelects();
}

function renderVehicles() {
    const table = document.getElementById("vehiclesTable");
    if (!table) return;

    table.innerHTML = vehicles.length
        ? vehicles.map((v, index) => `
            <tr>
                <td>${escapeHtml(v.number)}</td>
                <td>${escapeHtml(v.type)}</td>
                <td>${escapeHtml(v.capacity || "—")}</td>
                <td>${escapeHtml(v.carrier || OWN_COMPANY_NAME)}</td>
                <td><span class="status ${personClass(v.status)}">${escapeHtml(v.status)}</span></td>
                <td>
                    <button onclick="editVehicle(${index})">✏️</button>
                    <button onclick="deleteVehicle(${index})">🗑️</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="6" class="empty-state">Список транспорта пуст</td></tr>`;

    refreshStorage();
    fillRequestSelects();
}

function initRequestsPage() {
    const form = document.getElementById("requestForm");
    if (!form) return;

    fillRequestSelects();
    bindAddressField("from");
    bindAddressField("to");
    setupDateTimeField("departureDate", "departureTimeWrap", "departureTime");
    setupDateTimeField("arrivalDate", "arrivalTimeWrap", "arrivalTime");
    renderRequests();

    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    if (searchInput) searchInput.addEventListener("input", renderRequests);
    if (statusFilter) statusFilter.addEventListener("change", renderRequests);

    form.addEventListener("submit", function (e) {
        e.preventDefault();

       const originAddress = getAddressFromField("from");
const destinationAddress = getAddressFromField("to");

const request = {
    departureDateTime: combineDateTime(
        document.getElementById("departureDate").value,
        document.getElementById("departureTime").value
    ),
    arrivalDateTime: combineDateTime(
        document.getElementById("arrivalDate").value,
        document.getElementById("arrivalTime").value
    ),
    from: originAddress.city,
    to: destinationAddress.city,
    originAddress,
    destinationAddress,
    cargoName: document.getElementById("cargoName").value.trim(),
    cargoWeight: document.getElementById("cargoWeight").value,
    transportCost: document.getElementById("transportCost").value,
    carrier: document.getElementById("carrier").value,
    driver: document.getElementById("driver").value,
    vehicle: document.getElementById("vehicle").value,
    customer: document.getElementById("customer").value,
    status: document.getElementById("status").value
};

        if (requestEditIndex === null) {
            requests.push(request);
        } else {
            requests[requestEditIndex] = request;
            requestEditIndex = null;
        }

        form.reset();
        const status = document.getElementById("status");
        if (status) status.value = "Без статуса";

        fillRequestSelects();
        renderRequests();
    });
}

function initDriversPage() {
    const form = document.getElementById("driverForm");
    if (!form) return;

    fillSelectOptions(
        "driverCarrier",
        carriers,
        "name",
        "name"
    );

    renderDrivers();

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const item = {
            name: document.getElementById("driverName").value.trim(),
            phone: document.getElementById("driverPhone").value.trim(),
            carrier: document.getElementById("driverCarrier").value,
            status: document.getElementById("driverStatus").value
        };

        if (driverEditIndex === null) {
            drivers.push(item);
        } else {
            drivers[driverEditIndex] = item;
            driverEditIndex = null;
            driverOldName = "";
        }

        form.reset();
        document.getElementById("driverStatus").value = "Свободен";
        fillSelectOptions("driverCarrier", carriers, "name", "name", OWN_COMPANY_NAME);
        renderDrivers();
    });
}

function initVehiclesPage() {
    const form = document.getElementById("vehicleForm");
    if (!form) return;

    fillSelectOptions(
        "vehicleCarrier",
        carriers,
        "name",
        "name",
        OWN_COMPANY_NAME
    );

    renderVehicles();

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const item = {
            number: document.getElementById("vehicleNumber").value.trim(),
            type: document.getElementById("vehicleType").value.trim(),
            capacity: document.getElementById("vehicleCapacity").value.trim(),
            carrier: document.getElementById("vehicleCarrier").value,
            status: document.getElementById("vehicleStatus").value
        };

        if (vehicleEditIndex === null) {
            vehicles.push(item);
        } else {
            vehicles[vehicleEditIndex] = item;
            vehicleEditIndex = null;
            vehicleOldNumber = "";
        }

        form.reset();
        document.getElementById("vehicleStatus").value = "Свободен";
        fillSelectOptions("vehicleCarrier", carriers, "name", "name", OWN_COMPANY_NAME);
        renderVehicles();
    });
}

function renderCustomers() {
    const table = document.getElementById("customersTable");
    if (!table) return;

    table.innerHTML = customers.length
        ? customers.map((c, index) => `
            <tr>
                <td>${escapeHtml(c.name)}</td>
                <td>${escapeHtml(c.inn)}</td>
                <td>${escapeHtml(c.kpp)}</td>
                <td>${escapeHtml(c.legalAddress)}</td>
                <td>${escapeHtml(c.bankDetails)}</td>
                <td>${escapeHtml(c.managerName)}</td>
                <td>${escapeHtml(c.managerPhone)}<br>${escapeHtml(c.managerEmail || "")}</td>
                <td>
                    <button onclick="editCustomer(${index})">✏️</button>
                    <button onclick="deleteCustomer(${index})">🗑️</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="8" class="empty-state">Список заказчиков пуст</td></tr>`;

    refreshStorage();
}

function renderCarriers() {
    const table = document.getElementById("carriersTable");
    if (!table) return;

    table.innerHTML = carriers.length
        ? carriers.map((c, index) => `
            <tr>
                <td>${escapeHtml(c.name)}</td>
                <td>${escapeHtml(c.inn)}</td>
                <td>${escapeHtml(c.kpp)}</td>
                <td>${escapeHtml(c.legalAddress)}</td>
                <td>${escapeHtml(c.bankDetails)}</td>
                <td>${escapeHtml(c.managerName)}</td>
                <td>${escapeHtml(c.managerPhone)}<br>${escapeHtml(c.managerEmail || "")}</td>
                <td>${escapeHtml(c.ownership || "Внешний")}</td>
                <td>
                    <button onclick="editCarrier(${index})">✏️</button>
                    <button onclick="deleteCarrier(${index})">🗑️</button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="9" class="empty-state">Список перевозчиков пуст</td></tr>`;

    refreshStorage();
}

function initCustomersPage() {
    const form = document.getElementById("customerForm");
    if (!form) return;

    renderCustomers();

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const item = {
            name: document.getElementById("customerName").value.trim(),
            inn: document.getElementById("customerInn").value.trim(),
            kpp: document.getElementById("customerKpp").value.trim(),
            legalAddress: document.getElementById("customerAddress").value.trim(),
            bankDetails: document.getElementById("customerBank").value.trim(),
            managerName: document.getElementById("customerManager").value.trim(),
            managerPhone: document.getElementById("customerPhone").value.trim(),
            managerEmail: document.getElementById("customerEmail").value.trim()
        };

        if (customerEditIndex === null) {
            customers.push(item);
        } else {
            customers[customerEditIndex] = item;
            customerEditIndex = null;
            customerOldName = "";
        }

        form.reset();
        renderCustomers();
        fillRequestSelects();
        renderRequests();
    });
}

function initCarriersPage() {
    const form = document.getElementById("carrierForm");
    if (!form) return;

    renderCarriers();

    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const item = {
            name: document.getElementById("carrierName").value.trim(),
            inn: document.getElementById("carrierInn").value.trim(),
            kpp: document.getElementById("carrierKpp").value.trim(),
            legalAddress: document.getElementById("carrierAddress").value.trim(),
            bankDetails: document.getElementById("carrierBank").value.trim(),
            managerName: document.getElementById("carrierManager").value.trim(),
            managerPhone: document.getElementById("carrierPhone").value.trim(),
            managerEmail: document.getElementById("carrierEmail").value.trim(),
            ownership: document.getElementById("carrierOwnership").value
        };

        if (carrierEditIndex === null) {
            carriers.push(item);
        } else {
            carriers[carrierEditIndex] = item;
            carrierEditIndex = null;
            carrierOldName = "";
        }

        form.reset();
        const ownership = document.getElementById("carrierOwnership");
        if (ownership) ownership.value = "Внешний";

        renderCarriers();
        fillRequestSelects();
        renderRequests();
    });
}

function fillSelectOptions(selectId, items, valueKey, labelKey, selectedValue = "") {
    const select = document.getElementById(selectId);
    if (!select) return;

    select.innerHTML = items.length
        ? items.map(item => `<option value="${escapeHtml(item[valueKey])}">${escapeHtml(item[labelKey])}</option>`).join("")
        : `<option value="">Нет данных</option>`;

    if (selectedValue) select.value = selectedValue;
}

function setupDateTimeField(dateInputId, timeWrapId, timeInputId) {
    const dateInput = document.getElementById(dateInputId);
    const timeWrap = document.getElementById(timeWrapId);
    const timeInput = document.getElementById(timeInputId);

    if (!dateInput || !timeWrap || !timeInput) return;

    const sync = () => {
        if (dateInput.value) {
            timeWrap.hidden = false;
            if (!timeInput.value) {
                timeInput.value = "08:00";
            }
        } else {
            timeWrap.hidden = true;
            timeInput.value = "";
        }
    };

    dateInput.addEventListener("change", sync);
    dateInput.addEventListener("input", sync);
    sync();
}

function getDriversByCarrier(carrierName) {
    const list = drivers.filter(d => (d.carrier || OWN_COMPANY_NAME) === carrierName);
    return list.length ? list : [];
}

function getVehiclesByCarrier(carrierName) {
    const list = vehicles.filter(v => (v.carrier || OWN_COMPANY_NAME) === carrierName);
    return list.length ? list : [];
}

function markActiveNav() {
    const currentPage = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".top-nav a").forEach(link => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === currentPage);
    });
}

function markActiveNav() {
    const currentPage = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".top-nav a").forEach(link => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === currentPage);
    });
}

window.editCustomer = function (index) {
    const c = customers[index];
    if (!c) return;

    document.getElementById("customerName").value = c.name;
    document.getElementById("customerInn").value = c.inn;
    document.getElementById("customerKpp").value = c.kpp;
    document.getElementById("customerAddress").value = c.legalAddress;
    document.getElementById("customerBank").value = c.bankDetails;
    document.getElementById("customerManager").value = c.managerName;
    document.getElementById("customerPhone").value = c.managerPhone;
    document.getElementById("customerEmail").value = c.managerEmail || "";

    customerEditIndex = index;
    customerOldName = c.name;
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteCustomer = function (index) {
    if (!confirm("Удалить заказчика?")) return;
    customers.splice(index, 1);
    renderCustomers();
    fillRequestSelects();
    renderRequests();
};

window.editCarrier = function (index) {
    const c = carriers[index];
    if (!c) return;

    document.getElementById("carrierName").value = c.name;
    document.getElementById("carrierInn").value = c.inn;
    document.getElementById("carrierKpp").value = c.kpp;
    document.getElementById("carrierAddress").value = c.legalAddress;
    document.getElementById("carrierBank").value = c.bankDetails;
    document.getElementById("carrierManager").value = c.managerName;
    document.getElementById("carrierPhone").value = c.managerPhone;
    document.getElementById("carrierEmail").value = c.managerEmail || "";
    document.getElementById("carrierOwnership").value = c.ownership || "Внешний";

    carrierEditIndex = index;
    carrierOldName = c.name;
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteCarrier = function (index) {
    if (carriers[index]?.name === OWN_COMPANY_NAME) {
        alert("ООО МебельСтрой должно оставаться в списке перевозчиков.");
        return;
    }

    if (!confirm("Удалить перевозчика?")) return;

    carriers.splice(index, 1);
    renderCarriers();
    fillRequestSelects();
    renderRequests();
};

window.editRequest = function (index) {
    openRequestDetailsModal(index);
};

window.deleteRequest = function (index) {
    if (!confirm("Удалить заявку?")) return;
    requests.splice(index, 1);
    renderRequests();
};

window.editDriver = function (index) {
    const d = drivers[index];
    if (!d) return;

    const driverName = document.getElementById("driverName");
    const driverPhone = document.getElementById("driverPhone");
    const driverStatus = document.getElementById("driverStatus");

    if (driverName) driverName.value = d.name;
    if (driverPhone) driverPhone.value = d.phone;
    if (driverStatus) driverStatus.value = d.status;

    driverEditIndex = index;
    driverOldName = d.name;
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteDriver = function (index) {
    if (!confirm("Удалить водителя?")) return;

    const oldName = drivers[index].name;
    drivers.splice(index, 1);
    requests = requests.map(r => r.driver === oldName ? { ...r, driver: "Не назначен" } : r);

    renderDrivers();
    renderRequests();
};

window.editVehicle = function (index) {
    const v = vehicles[index];
    if (!v) return;

    const vehicleNumber = document.getElementById("vehicleNumber");
    const vehicleType = document.getElementById("vehicleType");
    const vehicleCapacity = document.getElementById("vehicleCapacity");
    const vehicleStatus = document.getElementById("vehicleStatus");

    if (vehicleNumber) vehicleNumber.value = v.number;
    if (vehicleType) vehicleType.value = v.type;
    if (vehicleCapacity) vehicleCapacity.value = v.capacity;
    if (vehicleStatus) vehicleStatus.value = v.status;

    vehicleEditIndex = index;
    vehicleOldNumber = v.number;
    window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteVehicle = function (index) {
    if (!confirm("Удалить транспорт?")) return;

    const oldNumber = vehicles[index].number;
    vehicles.splice(index, 1);
    requests = requests.map(r => r.vehicle === oldNumber ? { ...r, vehicle: "Не назначен" } : r);

    renderVehicles();
    renderRequests();
};

document.addEventListener("DOMContentLoaded", () => {
    bindAddressField("from");
    bindAddressField("to");
    markActiveNav();
    initDashboard();
    initRequestsPage();
    initDriversPage();
    initVehiclesPage();
    initCustomersPage();
    initCarriersPage();
    fillRequestSelects();
    refreshStorage();
});
