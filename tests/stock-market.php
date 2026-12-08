<?php
declare(strict_types=1);
require_once __DIR__ . '/../website/src/Store.php';

$checks = 0;
function check(bool $condition, string $message): void {
    global $checks; ++$checks;
    if (!$condition) throw new RuntimeException($message);
}
function eq(mixed $actual, mixed $expected, string $message): void {
    check($actual === $expected, $message . ': ' . json_encode([$actual, $expected]));
}
function rejected(callable $fn, string $message): void {
    try { $fn(); } catch (GameError $e) { check(true, $message); return; }
    throw new RuntimeException('No rechazó: ' . $message);
}
function fresh(int $count = 2, bool $enabled = true, int $cash = 4000): array {
    $s = Game::create('ABCDEFGH', 'Empresa 1', str_repeat('a', 64), $cash, $enabled);
    for ($i = 1; $i < $count; ++$i) Game::join($s, 'Empresa ' . ($i + 1), str_repeat(dechex($i + 10), 64));
    Game::command($s, 0, 'start', []);
    return $s;
}
function closeMarket(array &$s, array $stocks = [], array $resources = [], array $fixed = []): void {
    foreach ($s['players'] as $actor => $p) Game::command($s, $actor, 'pass', [
        'stockOrders' => $stocks[$actor] ?? [], 'orders' => $resources[$actor] ?? [], 'fixedOrders' => $fixed[$actor] ?? []]);
    foreach ($s['players'] as $actor => $p) Game::command($s, $actor, 'refineries-ready', []);
}
function settle(array &$s): void {
    while ($s['phase'] === 'settlement') Game::command($s, 0, 'settle', []);
}
function nextRound(array &$s): void {
    Game::command($s, 0, 'start-research', []);
    Game::command($s, 0, 'next', []);
}
// The stock fixtures offset $10 in disc income with $10 in operating costs.
function maintain(array &$s, array $pv): void {
    Game::command($s, 0, 'maintenance', []);
    foreach ($s['players'] as $actor => $p) Game::command($s, $actor, 'maintain', ['operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => $pv[$actor]]);
}
function inventory(array $s): void {
    foreach ($s['stock']['companies'] as $id => $company) {
        eq($company['available'] + array_sum($s['stock']['holdings'][$id]), 400, 'Se conservan las 400 acciones');
        check($company['available'] >= 0, 'Reserva no negativa');
        foreach ($s['stock']['holdings'][$id] as $qty) check(is_int($qty) && $qty >= 0, 'Tenencias enteras no negativas');
    }
}

// Maintenance tracks match the printed board and reject invalid positions.
$board = file_get_contents(__DIR__ . '/../tablero-jugador.html');
preg_match('/<div class="player-track player-expense-track"[^>]*>(.*?)<\/div>/s', $board, $expenseTrack);
preg_match_all('/<span>−\$(\d+)<\/span>/u', $expenseTrack[1], $expenseAmounts);
$printedCosts = array_map(fn(string $amount) => -100 * (int) $amount, $expenseAmounts[1]);
eq(count($printedCosts), 17, 'Diecisiete posiciones de costos operativos');
eq(Game::maintenanceRules()['operatingCosts'], $printedCosts, 'Los costos son iguales a los del tablero');
eq(Game::maintenanceRules()['discs'], range(1000, 4200, 200), 'Diecisiete ingresos de discos');
foreach ([false, true] as $withStocks) {
    foreach (range(0, 16) as $discPosition) {
        $m = fresh(1, $withStocks);
        closeMarket($m); settle($m); Game::command($m, 0, 'maintenance', []);
        $beforeCash = $m['players'][0]['cash'];
        foreach ([-1, 17, 1.5, '2'] as $invalid) {
            rejected(function() use (&$m, $invalid, $discPosition) {
                Game::command($m, 0, 'maintain', ['operatingCosts' => $discPosition, 'support' => 2, 'discs' => $invalid, 'pv' => 0]);
            }, 'Rechaza posición de discos inválida');
            rejected(function() use (&$m, $invalid, $discPosition) {
                Game::command($m, 0, 'maintain', ['operatingCosts' => $invalid, 'support' => 2, 'discs' => $discPosition, 'pv' => 0]);
            }, 'Rechaza posición de costos operativos inválida');
        }
        Game::command($m, 0, 'maintain', ['operatingCosts' => $discPosition, 'support' => 2, 'discs' => $discPosition, 'pv' => 0]);
        $income = 1000 + 200 * $discPosition;
        $result = $m['maintenance']['results'][$m['players'][0]['id']];
        eq($result['discsIncome'], $income, 'Ingreso de discos');
        eq($result['operatingCosts'], $printedCosts[$discPosition], 'Registra el importe elegido');
        eq($result['amount'], $income + $printedCosts[$discPosition] + 200, 'Total incluye discos, costos operativos y soporte');
        eq((int) $m['players'][0]['cash'], $beforeCash + $result['amount'], 'El total se aplica al saldo');
        eq($m['players'][0]['maintenanceChoice']['discs'], $discPosition, 'Recuerda la selección confirmada');
        $beforeRepeat = $m;
        rejected(function() use (&$m) { Game::command($m, 0, 'maintain', ['operatingCosts' => 7, 'support' => 0, 'discs' => 16, 'pv' => 0]); }, 'No cobra discos dos veces');
        eq($m, $beforeRepeat, 'Reintento no modifica el saldo ni la elección');
    }
}

// Emergency purchases charge server prices for one unit and only during execution.
foreach (['Ti' => 1000, 'Al' => 600, 'Nd' => 1500, 'Er' => 1000, 'Tr' => 1500] as $item => $maximum) {
    eq(Market::catalog()[$item]['max'], $maximum, 'Nuevo precio máximo: ' . $item);
}
$legacyResources = ['Gd' => 'Nd', 'Ce' => 'Er', 'H2SO4' => null, 'HCl' => null, 'FT' => null, 'En' => null];
$previousCatalog = static function (array &$game) use ($legacyResources): void {
    foreach ($legacyResources as $previous => $replacement) {
        $band = match ($previous) {
            'FT' => [100, 300, 600],
            'En' => [100, 200, 400],
            'H2SO4', 'HCl' => [200, 300, 500],
            default => [300, 600, 1000],
        };
        $game['catalog'][$previous] = array_replace($game['catalog'][$replacement ?? 'Fe'], [
            'id' => $previous, 'min' => $band[0], 'nominal' => $band[1], 'max' => $band[2],
        ]);
        $game['history'][$previous] = Market::warmup([$previous => $game['catalog'][$previous]], $game['seed'])[$previous];
    }
};
$previousPlanning = fresh(1, false);
$previousCatalog($previousPlanning);
$previousPlanning['players'][0]['orders'] = ['Gd' => 2, 'Nd' => 3, 'Ce' => -1, 'Er' => 1, 'En' => 3, 'H2SO4' => 2, 'FT' => -2];
$previousPlanning['players'][0]['debts'] = ['Gd' => 2, 'Nd' => 1, 'Ce' => 1, 'HCl' => 4, 'FT' => 1, 'En' => 1];
$migrated = Game::view($previousPlanning, 0);
eq($migrated['players'][0]['orders'], ['Nd' => 5], 'Combina las tierras raras y limpia las compras retiradas');
check(!isset($migrated['players'][0]['debts']), 'Las partidas guardadas convierten las deudas de recursos a dinero');
eq($migrated['players'][0]['cash'], 4000 - 3 * 1500 - 1000, 'Las deudas activas se descuentan a precio máximo');
Game::command($previousPlanning, 0, 'plan', []);
Game::command($previousPlanning, 0, 'plan', []);
eq($previousPlanning['players'][0]['cash'], $migrated['players'][0]['cash'], 'La conversión de deudas se aplica una sola vez');
eq(array_keys(array_intersect_key($migrated['catalog'], $legacyResources)), [], 'El catálogo activo excluye los recursos retirados');
eq($migrated['catalog']['Tr']['color'], '#8650c0', 'Transporte conserva su color en partidas guardadas');
$previousSettlement = fresh(1, false);
closeMarket($previousSettlement);
$previousCatalog($previousSettlement);
$previousSettlement['players'][0]['orders'] = ['Gd' => -2, 'Nd' => 1, 'En' => 1, 'HCl' => 1, 'FT' => -1];
$previousSettlement['settlement']['prices']['Gd'] = 600;
$previousSettlement['settlement']['prices']['HCl'] = 300;
$previousSettlement['settlement']['prices']['FT'] = 400;
$previousSettlement['settlement']['prices']['En'] = 200;
$priceNd = $previousSettlement['settlement']['prices']['Nd'];
$priceEn = $previousSettlement['settlement']['prices']['En'];
Game::command($previousSettlement, 0, 'settle', ['missing' => ['Gd' => 1, 'FT' => 1]]);
eq($previousSettlement['players'][0]['cash'], 4000 + 1200 - $priceNd - $priceEn - 300 + 400 - 1000 - 600, 'Una liquidación abierta conserva los precios cerrados y descuenta las faltas');
check(!isset($previousSettlement['players'][0]['debts']), 'Las faltas de la liquidación no generan deudas en recursos');
eq(array_keys(array_intersect_key($previousSettlement['catalog'], $legacyResources)), [], 'Retira del catálogo los recursos al terminar la liquidación');

foreach ([false, true] as $stockMarket) {
    foreach ([4000, 0] as $cash) {
        $sale = fresh(1, $stockMarket, $cash);
        closeMarket($sale, [], [['Ti' => -2]]);
        $sale['settlement']['prices']['Ti'] = 400;
        rejected(fn() => Game::command($sale, 0, 'settle', ['missing' => ['Ti' => 3]]), 'Las faltas no pueden superar la orden');
        Game::command($sale, 0, 'settle', ['missing' => ['Ti' => 1]]);
        $result = $sale['settlement']['results'][$sale['host']];
        eq($result['missingCharge'], 1000, 'Una unidad de titanio sin entregar descuenta $10');
        eq($result['amount'], -200, 'Cobra ambas unidades al cierre y se descuenta el máximo de la faltante');
        eq($sale['players'][0]['cash'], $cash - 200, 'El descuento se aplica al confirmar');
        eq($sale['players'][0]['lostPv'], 0, 'El faltante afecta la caja, sin quitar PV en Mercado');
        maintain($sale, [0]); nextRound($sale);
        eq($sale['players'][0]['lostPv'], 0, 'Un descubierto menor a $5 al cierre no quita PV');
    }
    $sale = fresh(1, $stockMarket, 0);
    closeMarket($sale, [], [['Ti' => -2]]);
    $sale['settlement']['prices']['Ti'] = 400;
    Game::command($sale, 0, 'settle', ['missing' => ['Ti' => 2]]);
    eq($sale['players'][0]['cash'], -1200, 'El descuento puede dejar un descubierto');
    eq($sale['players'][0]['lostPv'], 0, 'Aunque el descubierto supere $5, en Mercado no se descuentan PV');
    $recovered = $sale;
    maintain($recovered, [0]);
    Game::command($recovered, 0, 'start-research', []);
    Game::command($recovered, 0, 'cash', ['amount' => 1200, 'reason' => 'Ingreso']);
    Game::command($recovered, 0, 'next', []);
    eq($recovered['players'][0]['lostPv'], 0, 'Recuperar el saldo durante Investigación evita la pérdida');
    maintain($sale, [0]); nextRound($sale);
    eq($sale['players'][0]['lostPv'], 2, 'Al cerrar la ronda se pierde 1 PV por cada $5 completos de descubierto');
}

$titanium = fresh(2, false, 6000);
closeMarket($titanium, [], [['Ti' => -2], []]);
$titanium['settlement']['prices']['Ti'] = 552;
Game::command($titanium, 0, 'settle', ['missing' => ['Ti' => 2]]);
eq($titanium['phase'], 'settlement', 'Mercado sigue abierto mientras falta otro jugador');
eq($titanium['players'][0]['cash'], 5104, 'Dos titanios faltantes descuentan $20 del saldo al confirmar');
eq($titanium['players'][0]['lostPv'], 0, 'El descuento del saldo no quita PV');
Game::command($titanium, 1, 'settle', []);
eq($titanium['phase'], 'execution', 'Tras la última liquidación comienza Ejecución');
eq(Game::view($titanium, 0)['players'][0]['cash'], 5104, 'Ejecución ya recibe el saldo descontado');

$oldPenalty = fresh(1, false, 0);
closeMarket($oldPenalty); settle($oldPenalty);
$oldPenalty['players'][0]['lostPv'] = 2;
$oldPenalty['ledger'][] = ['round' => 1, 'player' => $oldPenalty['host'], 'amount' => 0,
    'reason' => 'Penalización por deudas', 'pv' => -2, 'debtValue' => 1000];
eq(Game::view($oldPenalty, 0)['players'][0]['lostPv'], 0, 'Una ronda activa devuelve la penalización de Mercado aplicada con la regla anterior');
Game::command($oldPenalty, 0, 'cash', ['amount' => -1500, 'reason' => 'Retiro']);
maintain($oldPenalty, [0]);
Game::command($oldPenalty, 0, 'finish', []);
eq($oldPenalty['players'][0]['lostPv'], 3, 'Al finalizar la partida se usa el saldo final sin cobrar dos veces');
$energy = fresh(1, false);
eq(array_intersect_key($energy['catalog'], $legacyResources), [], 'Una partida nueva excluye los recursos retirados');
foreach (['plan', 'pass'] as $action) {
    rejected(function() use (&$energy, $action) { Game::command($energy, 0, $action, ['orders' => ['En' => 1]]); }, 'No permite comprar Energía en Mercado');
    rejected(function() use (&$energy, $action) { Game::command($energy, 0, $action, ['orders' => ['En' => -1]]); }, 'No permite vender Energía en Mercado');
}
closeMarket($energy); settle($energy);
check(!isset($energy['settlement']['prices']['En']) && !isset($energy['history']['En']), 'El cierre y el historial excluyen Energía');
check(!isset(Game::view($energy, 0)['emergencyPrices']['En']), 'La Energía no tiene un precio de compra de emergencia');
rejected(function() use (&$energy) { Game::command($energy, 0, 'emergency-buy', ['item' => 'En']); }, 'No permite comprar Energía de emergencia');
$ti = Market::catalog()['Ti'];
eq(Market::price($ti, 400, 0), 420, 'El titanio recorre el 10 % hacia la referencia con demanda neta cero');
eq(Market::price($ti, 400, 10), 710, 'Ejemplo de titanio con 10 compras netas');
eq(Market::price($ti, 400, -10), 360, 'Ejemplo de titanio con 10 ventas netas');
$oldGame = fresh(2, false);
rejected(function() use (&$oldGame) { Game::command($oldGame, 0, 'plan', ['orders' => ['FT' => 1]]); }, 'No permite operar con fichas de técnica');
unset($oldGame['catalog']['Cu'], $oldGame['history']['Cu']);
$cuHistory = Game::view($oldGame, 0)['history']['Cu'];
eq(count($cuHistory), 3, 'La partida guardada recupera el historial inicial del Cobre');
closeMarket($oldGame, [], [['Cu' => 14], ['Cu' => -4]]);
eq($oldGame['settlement']['flows']['Cu'], ['buy' => 14, 'sell' => 4, 'external' => 10], 'El mercado calcula la demanda neta de Cobre');
$cuPrice = Market::price(Market::catalog()['Cu'], end($cuHistory)['price'], 10);
eq($oldGame['settlement']['prices']['Cu'], $cuPrice, 'El cierre aplica la presión al precio del Cobre');
settle($oldGame);
eq(array_column($oldGame['players'], 'cash'), [4000 - 14 * $cuPrice, 4000 + 4 * $cuPrice], 'La liquidación cobra la compra y acredita la venta de Cobre');
rejected(function() use (&$oldGame) { Game::command($oldGame, 0, 'emergency-buy', ['item' => 'FT']); }, 'No permite comprar fichas de técnica de emergencia');
$oldLimits = fresh(1, false);
closeMarket($oldLimits); settle($oldLimits);
$oldLimits['catalog']['Tr']['max'] = 1100;
$closedPrices = $oldLimits['settlement']['prices'];
eq(Game::view($oldLimits, 0)['emergencyPrices']['Tr'], 1500, 'Partida guardada muestra el nuevo máximo');
$cashBefore = $oldLimits['players'][0]['cash'];
Game::command($oldLimits, 0, 'emergency-buy', ['item' => 'Tr']);
eq($oldLimits['players'][0]['cash'], $cashBefore - 1500, 'Partida guardada cobra el nuevo máximo');
eq($oldLimits['settlement']['prices'], $closedPrices, 'Cambiar máximos conserva los precios ya liquidados');
foreach ([false, true] as $withStocks) {
    $e = fresh(2, $withStocks);
    rejected(function() use (&$e) { Game::command($e, 0, 'emergency-buy', ['item' => 'Fe']); }, 'No compra de emergencia en Planificación');
    closeMarket($e); settle($e);
    $otherCash = $e['players'][1]['cash'];
    $prices = Game::view($e, 0)['emergencyPrices'];
    foreach ($prices as $item => $price) {
        $beforeCash = $e['players'][0]['cash'];
        Game::command($e, 0, 'emergency-buy', ['item' => $item, 'price' => 1, 'amount' => 0, 'qty' => 99, 'player' => $e['players'][1]['id']]);
        eq($e['players'][0]['cash'], $beforeCash - $price, 'Cobra una unidad al precio del servidor');
        eq($e['players'][1]['cash'], $otherCash, 'No puede cobrar a otro jugador');
        eq(end($e['ledger'])['emergency'], ['item' => $item, 'qty' => 1, 'unitPrice' => $price], 'Compra identificada en el registro');
        $expected = $e['catalog'][$item]['max'] ?? ($item === 'project' ? 300 : 700);
        eq($price, $expected, 'Máximo para recursos, $7 para ingenieros y $3 para proyectos');
    }
    foreach ([null, [], 'unknown'] as $invalid) {
        rejected(function() use (&$e, $invalid) { Game::command($e, 0, 'emergency-buy', ['item' => $invalid]); }, 'No permite productos desconocidos');
    }
    Game::command($e, 0, 'maintenance', []);
    rejected(function() use (&$e) { Game::command($e, 0, 'emergency-buy', ['item' => 'Fe']); }, 'No compra de emergencia en Mantenimiento');
}
$emergencyStore = new Store(['dsn' => 'sqlite::memory:', 'user' => null, 'password' => null]);
$emergencyStore->initialize(); $emergencyToken = str_repeat('c', 64);
$emergencyView = $emergencyStore->enter('create', ['name' => 'Emergencia'], $emergencyToken, 'emergency-create-01');
$emergencyCode = $emergencyView['code'];
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-start-001', 'start', ['round' => 0]);
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-pass-0001', 'pass', ['round' => 1]);
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-ready-001', 'refineries-ready', ['round' => 1]);
$emergencyView = $emergencyStore->read($emergencyCode);
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-settle-01', 'settle', ['round' => 1, 'player' => $emergencyView['players'][0]['id']]);
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-buy-00001', 'emergency-buy', ['round' => 1, 'item' => 'IM']);
$afterEmergency = $emergencyStore->read($emergencyCode);
$emergencyStore->mutate($emergencyCode, $emergencyToken, 'emergency-buy-00001', 'emergency-buy', ['round' => 1, 'item' => 'IM']);
eq($emergencyStore->read($emergencyCode), $afterEmergency, 'Reintentar compra de emergencia no duplica el cobro');
eq(end($afterEmergency['ledger'])['amount'], -700, 'Contratación de emergencia persiste $7');

// Mine purchases and sales stay in the market before execution.
$s = fresh(3);
closeMarket($s, [], [], [['mine' => 3], ['mine' => -2], ['mine' => 2]]);
settle($s);
eq($s['players'][0]['cashUnits'], 2500 * StockMarket::SCALE, 'Comprar 3 yacimientos cuesta $15');
eq($s['players'][1]['cashUnits'], 4600 * StockMarket::SCALE, 'Vender 2 yacimientos da $6');
eq($s['players'][2]['cashUnits'], 3000 * StockMarket::SCALE, 'Comprar 2 yacimientos cuesta $10');
eq($s['phase'], 'execution', 'Después de Mercado empieza Ejecución aunque se compren yacimientos');
eq(array_column(Game::view($s, 0)['players'], 'fixedOrders'),
    [['mine' => 3], ['mine' => -2], ['mine' => 2]], 'La vista indica cuántos yacimientos se compraron o vendieron');

$s = fresh(1, false);
closeMarket($s, [], [], [['mine' => -3]]);
settle($s);
eq($s['players'][0]['cash'], 4900, 'Venta de yacimientos a $3 cada uno sin bolsa');
eq($s['phase'], 'execution', 'Las ventas también se liquidan antes de Ejecución');

$oldMines = fresh(2, false);
closeMarket($oldMines, [], [], [['mine' => 3], ['mine' => 2]]);
Game::command($oldMines, 0, 'settle', []);
[$paid, $next] = array_column($oldMines['players'], 'id');
$oldMines['settlement']['mineBuyers'] = [$paid, $next];
settle($oldMines);
eq(Game::view($oldMines, 0)['pendingMineDraws'], [$paid], 'Se recuerdan únicamente los robos de compras liquidadas con la regla anterior');
eq(array_column($oldMines['players'], 'cash'), [2500, 3000], 'Migrar la partida no cobra de nuevo');
$oldPhase = $oldMines;
$oldPhase['phase'] = 'mine-purchase';
$oldPhase['settlement']['mineBuyers'] = [$paid, $next];
$view = Game::view($oldPhase, 0);
eq($view['phase'], 'execution', 'Las partidas en la antigua fase pasan a Ejecución');
eq($view['pendingMineDraws'], [$paid, $next], 'Recuerda las compras ya pagadas de una liquidación terminada');
Game::command($oldMines, 0, 'maintenance', []);
check(!isset($oldMines['pendingMineDraws']), 'Se retira el recordatorio al terminar Ejecución');

// End-of-round phases, physical offers and legacy refunds.
$s = fresh(4);
closeMarket($s); settle($s);
Game::command($s, 0, 'maintenance', []);
$entry = ['operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => 0];
foreach ([0, 1, 2] as $actor) Game::command($s, $actor, 'maintain', $entry);
eq($s['phase'], 'maintenance', 'Los eventos esperan la confirmación de todos');
rejected(fn() => Game::command($s, 0, 'start-research', []), 'El anfitrión espera el cierre de Mantenimiento');
Game::command($s, 3, 'maintain', $entry);
eq($s['phase'], 'events', 'La última confirmación abre Eventos sin intervención del anfitrión');
check($s['stock']['round']['maintenance'] !== null, 'El cierre bursátil se completa antes de Eventos');
$olderMaintenance = $s;
$olderMaintenance['phase'] = 'maintenance';
eq(Game::view($olderMaintenance, 0)['phase'], 'events', 'Un mantenimiento ya completo pasa a Eventos al recuperarse');
Game::command($s, 0, 'cash', ['amount' => 100, 'reason' => 'Evento']);
Game::command($s, 0, 'start-research', []);
eq($s['phase'], 'research', 'Investigación va después de Eventos');
rejected(fn() => Game::command($s, 1, 'next', []), 'Solo el anfitrión abre la próxima ronda');
Game::command($s, 0, 'cash', ['amount' => -200, 'reason' => 'Retiro']);
Game::command($s, 0, 'cash', ['amount' => 200, 'reason' => 'Depósito']);
eq($s['players'][0]['cashUnits'], 4100 * StockMarket::SCALE, 'Investigación admite depósitos y retiros');
$legacyResearch = $s;
[$a, $b] = array_column($legacyResearch['players'], 'id');
StockMarket::credit($legacyResearch, 0, -200 * StockMarket::SCALE);
$legacyResearch['research'] = ['offers' => [
    $a . '-1' => ['from' => $a, 'to' => $b, 'amount' => 200, 'accepted' => null],
    $b . '-1' => ['from' => $b, 'to' => $a, 'amount' => 300, 'accepted' => false],
]];
$view = Game::view($legacyResearch, 0);
eq($view['players'][0]['cashUnits'], 4100 * StockMarket::SCALE, 'Se devuelven las monedas reservadas pendientes');
eq($view['players'][1]['cashUnits'], 4000 * StockMarket::SCALE, 'Los pagos ya resueltos se conservan');
Game::command($legacyResearch, 0, 'cash', ['amount' => 100, 'reason' => 'Depósito']);
Game::command($legacyResearch, 0, 'next', []);
eq($legacyResearch['players'][0]['cashUnits'], 4200 * StockMarket::SCALE, 'La devolución se aplica una sola vez');
Game::command($s, 0, 'next', []);
eq([$s['round'], $s['phase']], [2, 'planning'], 'El anfitrión abre la próxima ronda desde Investigación');

// Feature defaults and compatibility, including legacy states with no options.
$legacy = fresh(2, false); unset($legacy['options']);
check(!isset($legacy['stock']), 'Partida antigua sin bolsa');
rejected(fn() => StockMarket::orders($legacy, 0, ['anything' => 1]), 'Rechaza bolsa desactivada');
$enabled = $legacy; $enabled['options'] = ['stockMarket' => true]; StockMarket::initialize($enabled);
$resources = [['Fe' => 2, 'Cu' => -1], ['Fe' => -1]];
$fixed = [['project' => 1], ['IM' => 1]];
closeMarket($legacy, [], $resources, $fixed); closeMarket($enabled, [], $resources, $fixed);
eq($enabled['history'], $legacy['history'], 'Precios de recursos idénticos con bolsa sin operaciones');
settle($legacy); settle($enabled);
foreach ($legacy['players'] as $i => $p) {
    eq((float) $enabled['players'][$i]['cash'], (float) $p['cash'], 'Caja de recursos idéntica');
    eq($enabled['players'][$i]['lostPv'], $p['lostPv'], 'Mercado no descuenta PV con bolsa ni sin ella');
}
maintain($legacy, [0, 0]); maintain($enabled, [0, 0]);
eq($enabled['phase'], $legacy['phase'], 'Mismas fases');
check(!isset($legacy['timePressureStartedAt']) && !isset($legacy['players'][0]['passBonus']), 'Partida antigua sin bono por pasar');

// Bonus timing and exact refunds, including when the cash balance uses stock units.
$s = fresh(4);
$s['options']['timePressure'] = true;
Game::command($s, 0, 'plan', []);
check(!isset($s['timePressureStartedAt']), 'Guardar un plan no inicia el temporizador');
Game::command($s, 0, 'pass', []);
eq($s['players'][0]['passBonus'], 1000, 'El primer pase premia $10');
eq($s['players'][0]['cashUnits'], 5000 * StockMarket::SCALE, 'El bono se acredita de inmediato');
$startedAt = $s['timePressureStartedAt'];
Game::command($s, 1, 'pass', []);
eq($s['players'][1]['passBonus'], 900, 'El temporizador comienza en $9');
$s['timePressureStartedAt'] = $startedAt - 4500;
Game::command($s, 2, 'pass', []);
eq($s['players'][2]['passBonus'], 700, 'El monto baja $1 cada dos segundos');
Game::command($s, 2, 'unpass', []);
eq(end($s['ledger'])['amount'], -700, 'Retirar un pase revierte el monto original');
Game::command($s, 2, 'unpass', []);
eq($s['players'][2]['cashUnits'], 4000 * StockMarket::SCALE, 'Un segundo retiro no mueve la caja');
Game::command($s, 2, 'pass', []);
eq($s['players'][2]['passBonus'], 0, 'Volver a pasar en la misma ronda no recupera el bono');
$s['timePressureStartedAt'] = $startedAt - 20000;
Game::command($s, 3, 'pass', []);
eq($s['players'][3]['passBonus'], 0, 'El bono tiene un mínimo de $0');
foreach ($s['players'] as $actor => $p) Game::command($s, $actor, 'refineries-ready', []);
settle($s); maintain($s, [0, 0, 0, 0]);
nextRound($s);
check(!isset($s['timePressureStartedAt']) && !isset($s['players'][2]['passBonus']), 'La siguiente ronda reinicia el bono y el temporizador');
Game::command($s, 2, 'pass', []);
eq($s['players'][2]['passBonus'], 1000, 'Quien retiró su pase vuelve a ser elegible en la próxima ronda');

// Renaming only changes the authenticated player's name, including during play.
$s = fresh(); $before = $s;
Game::command($s, 1, 'rename', ['name' => '  Nuevo nombre  ', 'player' => $s['players'][0]['id']]);
eq($s['players'][1]['name'], 'Nuevo nombre', 'Jugador puede cambiar su propio nombre');
$expected = $before; $expected['players'][1]['name'] = 'Nuevo nombre';
eq($s, $expected, 'Cambiar nombre conserva identidad, fondos y órdenes sin modificar a otro jugador');
foreach (['', '   ', str_repeat('a', 41), 'EMPRESA 1'] as $invalid) {
    rejected(function() use (&$s, $invalid) { Game::command($s, 1, 'rename', ['name' => $invalid]); }, 'Rechaza nombre vacío, largo o duplicado');
}
Game::command($s, 1, 'rename', ['name' => 'NUEVO NOMBRE']);
eq($s['players'][1]['name'], 'NUEVO NOMBRE', 'Permite corregir mayúsculas del propio nombre');

// Boundaries, secrecy, treasury, one price for all, and real-time market effects.
$s = fresh(); [$a, $b] = array_column($s['players'], 'id');
foreach ($s['stock']['companies'] as $c) { eq($c['price'], 300, 'Precio inicial $3'); eq($c['available'], 400, 'Acciones iniciales al mercado'); }
rejected(fn() => StockMarket::orders($s, 0, [$a => 6, $b => 5]), 'Límite total 10');
rejected(fn() => StockMarket::orders($s, 0, [$a => -1]), 'No vende lo que no posee');
rejected(fn() => StockMarket::orders($s, 0, [$a => 0.5]), 'Solo acciones enteras');
Game::command($s, 0, 'plan', ['stockOrders' => [$a => 2, $b => 8]]);
check(!isset(Game::view($s, 1)['players'][0]['stockOrders']), 'Órdenes ajenas secretas');
Game::command($s, 0, 'pass', ['stockOrders' => [$a => 2, $b => 8]]);
Game::command($s, 0, 'unpass', []);
Game::command($s, 1, 'pass', ['stockOrders' => [$a => 3]]);
Game::command($s, 0, 'pass', ['stockOrders' => [$a => 2, $b => 8]]);
eq($s['phase'], 'refineries', 'El último pase inicia Refinerías');
eq($s['settlement'], null, 'Mercado todavía no liquida');
check(!isset(Game::view($s, 0)['players'][1]['stockOrders']), 'Órdenes ajenas ocultas durante Refinerías');
rejected(function() use (&$s) { Game::command($s, 0, 'settle', []); }, 'No permite liquidar durante Refinerías');
Game::command($s, 0, 'refineries-ready', []);
Game::command($s, 0, 'refineries-ready', []);
eq($s['phase'], 'refineries', 'Dos confirmaciones del mismo jugador cuentan como una');
Game::command($s, 1, 'refineries-ready', []);
eq($s['phase'], 'settlement', 'El último listo abre Mercado');
eq($s['settlement']['order'], [$b, $a], 'La liquidación conserva el orden de pase');
eq(count($s['stock']['round']['market']['trades']), 3, 'Todas las operaciones ejecutadas juntas');
eq($s['stock']['companies'][$a]['price'], 300, 'Compras no alteran precio de ejecución');
eq($s['players'][0]['cashUnits'], 1000 * 200, 'Compra debita caja');
inventory($s);
rejected(function() use (&$s) { StockMarket::closeMarket($s); }, 'No repite mercado');
settle($s); maintain($s, [6, 3]);
$r = $s['stock']['round']['maintenance']['results'];
eq($r[$a]['status'], 'exempt', 'Primera ronda exenta');
eq($r[$a]['pvDelta'], 0, 'Primera ronda sin premio');
eq($r[$a]['paidUnits'], 0, 'Primera ronda sin dividendos');
eq($r[$a]['nextDemand'], 40, 'Demanda proporcional 2:1');
eq($r[$b]['nextDemand'], 20, 'Demanda total 60');
eq($r[$a]['newPrice'], 345, 'Cierre suma compras netas y demanda');
eq($r[$b]['newPrice'], 328, 'Cierre independiente por empresa');
rejected(function() use (&$s) { StockMarket::closeMaintenance($s); }, 'No repite dividendos');
nextRound($s);
eq($s['stock']['round']['basePv'][$a], 6, 'Base siguiente tras ajustes');
closeMarket($s, [[$b => -1], [$a => -1]]); settle($s);
$before = array_column($s['players'], 'cashUnits', 'id');
maintain($s, [10, 6]);
$r = $s['stock']['round']['maintenance']['results'];
eq($r[$a]['status'], 'met', 'Cumplimiento exacto');
eq($r[$a]['pvDelta'], 1, 'Premio +1');
eq($r[$b]['status'], 'exceeded', 'Superación');
eq($r[$b]['pvDelta'], 2, 'Premio +2');
eq($r[$a]['dueUnits'], 345 * 398, 'Tesorería descontada del dividendo');
eq($r[$a]['receivedUnits'], 328 * 7, 'Recibe por acciones ajenas');
eq($r[$b]['receivedUnits'], 345 * 2, 'Recepción del otro jugador');
eq($s['players'][0]['cashUnits'], $before[$a] - 345 * 398 + 328 * 7, 'Caja exacta con fracciones de centavo');
eq($r[$a]['bankUnits'], $r[$a]['paidUnits'] - $r[$b]['receivedUnits'], 'Dividendos de reserva desaparecen al mercado');
eq($r[$a]['finalPv'], 11, 'Puntaje final incluye premio');
eq($r[$a]['nextExpectation'], 3, 'Expectativa posterior al premio');
eq(count($s['stock']['history']), 2, 'Historial de ambas rondas');
inventory($s);

// Scarcity includes simultaneous sales. Largest remainders are deterministic.
$s = fresh(3); [$a, $b, $c] = array_column($s['players'], 'id');
$s['stock']['holdings'][$a][$c] = 399; $s['stock']['companies'][$a]['available'] = 1;
closeMarket($s, [[$a => 10], [$a => 5], [$a => -1]]);
eq($s['stock']['holdings'][$a][$a], 1, 'Escasez adjudica primer resto');
eq($s['stock']['holdings'][$a][$b], 1, 'Escasez adjudica segundo resto');
eq($s['stock']['holdings'][$a][$c], 398, 'Venta siempre aceptada'); inventory($s);
eq(StockMarket::apportion(['b' => 1, 'a' => 1], 1), ['b' => 0, 'a' => 1], 'Desempate estable');
eq(StockMarket::apportion(['a' => 0, 'b' => 0], 60), ['a' => 0, 'b' => 0], 'Expectativas cero sin demanda');

// Purchases may create debt, but a negative opening balance blocks the next round.
$s = fresh(1, true, 0); $a = $s['players'][0]['id'];
closeMarket($s, [[$a => 10]]); eq($s['players'][0]['cashUnits'], -600000, 'Compra permite descubierto');
settle($s); eq($s['players'][0]['lostPv'], 0, 'El descubierto bursátil tampoco se penaliza en Mercado');
maintain($s, [0]); nextRound($s);
eq($s['players'][0]['lostPv'], 6, 'El descubierto bursátil cuenta al cierre de la ronda');
eq($s['stock']['round']['basePv'][$a], -6, 'La base bursátil siguiente incluye los PV perdidos al cierre');
rejected(fn() => StockMarket::orders($s, 0, [$a => 1]), 'Saldo inicial negativo impide comprar');
Game::command($s, 0, 'cash', ['amount' => 10000, 'reason' => 'Ingreso']);
rejected(fn() => StockMarket::orders($s, 0, [$a => 1]), 'Ingreso posterior no cambia bloqueo de ronda');
eq(StockMarket::orders($s, 0, [$a => -1]), [$a => -1], 'Venta permitida con bloqueo');

// Floor, failure, exact solvency and payment-before-receipt behavior.
$s = fresh(); [$a, $b] = array_column($s['players'], 'id');
closeMarket($s); settle($s); maintain($s, [3, 3]); nextRound($s);
closeMarket($s); settle($s);
// Both owe 660 cents. A has 659.995, and B owns ten shares of A (but A is unpaid).
$s['stock']['holdings'][$b][$a] = 10; $s['stock']['companies'][$b]['available'] = 390;
StockMarket::credit($s, 0, 131999 - $s['players'][0]['cashUnits']);
Game::command($s, 0, 'maintenance', []);
rejected(function() use (&$s) { Game::command($s, 0, 'cash', ['amount' => 100, 'reason' => 'Tarde']); }, 'Caja bloqueada durante evaluación');
Game::command($s, 0, 'maintain', ['operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => 6]);
rejected(function() use (&$s) { Game::command($s, 0, 'maintain', ['operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => 6]); }, 'No repite mantenimiento individual');
Game::command($s, 1, 'maintain', ['operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => 5]);
$r = $s['stock']['round']['maintenance']['results'];
eq($r[$a]['status'], 'unpaid', 'Falta medio centavo: impaga');
eq($r[$a]['paidUnits'], 0, 'No paga parcialmente');
eq($r[$a]['pvDelta'], -2, 'Penalización ceil(3/2)');
eq($r[$b]['status'], 'missed', 'Incumple objetivo PV');
eq($s['players'][0]['cashUnits'], 131999, 'Impago no genera deuda');
Game::command($s, 0, 'cash', ['amount' => 1000, 'reason' => 'Cobro por evento']);
eq($s['players'][0]['cashUnits'], 331999, 'Evento permite cobrar después de evaluar expectativas');
Game::command($s, 1, 'cash', ['amount' => -700, 'reason' => 'Pago por evento']);
eq($s['stock']['round']['maintenance']['results'], $r, 'Los eventos no recalculan expectativas ni dividendos');
eq(end($s['ledger'])['reason'], 'Pago por evento', 'El evento queda identificado en el registro');

$s = fresh(); [$a, $b] = array_column($s['players'], 'id');
closeMarket($s); settle($s); maintain($s, [3, 3]); nextRound($s);
closeMarket($s); settle($s);
$s['stock']['holdings'][$b][$a] = 10; $s['stock']['companies'][$b]['available'] = 390;
StockMarket::credit($s, 0, 131999 - $s['players'][0]['cashUnits']);
maintain($s, [6, 6]); $r = $s['stock']['round']['maintenance']['results'];
eq($r[$a]['status'], 'unpaid', 'Recibir no financia pago propio');
eq($r[$a]['receivedUnits'], 3300, 'Aun impaga recibe dividendos ajenos');
check($s['players'][0]['cashUnits'] > $r[$a]['dueUnits'], 'Solvencia se evaluó antes de recibir');

$s = fresh(1); $a = $s['players'][0]['id'];
$s['stock']['holdings'][$a][$a] = 400; $s['stock']['companies'][$a]['available'] = 0;
$s['stock']['companies'][$a]['price'] = 50; $s['stock']['round']['prices'][$a] = 50;
closeMarket($s, [[$a => -400]]); settle($s); maintain($s, [0]);
eq($s['stock']['companies'][$a]['price'], 50, 'Piso $0,50 tras venta masiva'); inventory($s);

// Persistent commands: replay, rollback, phase guards and reload.
$store = new Store(['dsn' => 'sqlite::memory:', 'user' => null, 'password' => null]); $store->initialize();
$token = str_repeat('a', 64);
$v = $store->enter('create', ['name' => 'Persistida', 'stockMarket' => true], $token, 'create-stock-0001'); $code = $v['code'];
$store->mutate($code, $token, 'start-stock-00001', 'start', ['round' => 0]);
$id = $store->read($code)['players'][0]['id'];
$plan = ['round' => 1, 'stockOrders' => [$id => 10]];
$store->mutate($code, $token, 'pass-stock-000001', 'pass', $plan); $saved = $store->read($code);
$store->mutate($code, $token, 'pass-stock-000001', 'pass', $plan);
eq($store->read($code), $saved, 'Reintento no duplica acciones ni caja');
rejected(fn() => $store->mutate($code, $token, 'pass-stock-000001', 'pass', ['round' => 1]), 'Clave reutilizada con otro contenido');
rejected(fn() => $store->mutate($code, $token, 'pass-stock-000002', 'pass', $plan), 'Clave nueva no repite fase');
eq($store->read($code), $saved, 'Rechazos hacen rollback completo');
$store->mutate($code, $token, 'ready-stock-00001', 'refineries-ready', ['round' => 1]);
$readyState = $store->read($code);
$store->mutate($code, $token, 'ready-stock-00001', 'refineries-ready', ['round' => 1]);
eq($store->read($code), $readyState, 'Reintentar Listo conserva un único cierre de mercado');
$store->mutate($code, $token, 'settle-stock-001', 'settle', ['round' => 1, 'player' => $id]);
$store->mutate($code, $token, 'maint-stock-0001', 'maintenance', ['round' => 1]);
$entry = ['round' => 1, 'operatingCosts' => 2, 'support' => 0, 'discs' => 0, 'pv' => 3];
$store->mutate($code, $token, 'maintain-stock01', 'maintain', $entry); $saved = $store->read($code);
$store->mutate($code, $token, 'maintain-stock01', 'maintain', $entry);
eq($store->read($code), $saved, 'Reintento no duplica cierre ni dividendos');
eq(count($saved['stock']['history']), 1, 'Historial se persiste una vez');
rejected(fn() => $store->mutate($code, $token, 'maintain-stock02', 'maintain', $entry), 'Clave nueva no repite mantenimiento');
$store->mutate($code, $token, 'stock-research-001', 'start-research', ['round' => 1]);
$store->mutate($code, $token, 'next-stock-00001', 'next', ['round' => 1]);
rejected(fn() => $store->mutate($code, $token, 'stale-stock-0001', 'pass', $plan), 'Rechaza ronda anterior');
eq($store->read($code)['stock']['round']['round'], 2, 'Recarga conserva ronda y cartera');
check(!isset($store->read($code)['refineriesReady']), 'La siguiente ronda reinicia las confirmaciones de Refinerías');

// Cash movements and debt thresholds retain fractions from earlier dividends.
$s = fresh(1); $a = $s['players'][0]['id'];
StockMarket::credit($s, 0, -$s['players'][0]['cashUnits'] - 99999);
closeMarket($s); settle($s);
maintain($s, [0]); nextRound($s);
eq($s['players'][0]['lostPv'], 0, 'Deuda menor a $5 no se redondea para penalizar');
Game::command($s, 0, 'cash', ['amount' => 100, 'reason' => 'Ingreso exacto']);
eq($s['players'][0]['cashUnits'], -79999, 'Caja regular conserva fracción de centavo');

// Full treasury owes nothing, even if the issuer is otherwise in debt.
$s = fresh(1); $a = $s['players'][0]['id'];
closeMarket($s); settle($s); maintain($s, [3]); nextRound($s);
$s['stock']['holdings'][$a][$a] = 400; $s['stock']['companies'][$a]['available'] = 0;
closeMarket($s); settle($s); StockMarket::credit($s, 0, -$s['players'][0]['cashUnits'] - 1);
maintain($s, [6]);
eq($s['stock']['round']['maintenance']['results'][$a]['status'], 'met', 'Tesorería total no requiere caja para dividendos');
eq($s['stock']['round']['maintenance']['results'][$a]['dueUnits'], 0, 'Tesorería total exenta de pago');

// Numeric-looking hexadecimal IDs must retain their string identity in the ledger.
$s = Game::create('ABCDEFGH', 'Numeric ID', str_repeat('a', 64), 4000, true);
$s['players'][0]['id'] = '1234567890123456'; $s['host'] = $s['players'][0]['id'];
Game::command($s, 0, 'start', []);
closeMarket($s, [['1234567890123456' => 1]]); settle($s); maintain($s, [3]);
foreach (array_filter($s['ledger'], fn($entry) => isset($entry['stock'])) as $entry) eq($entry['player'], '1234567890123456', 'Identidad de jugador conservada');

// Randomized complete rounds: invariants, immutable archives and exact ledger.
mt_srand(20261101);
$s = fresh(4, true, 100000); $firstArchive = null;
for ($round = 1; $round <= 60; ++$round) {
    $orders = []; $ids = array_column($s['players'], 'id');
    foreach ($s['players'] as $actor => $p) {
        $id = $ids[mt_rand(0, 3)]; $held = $s['stock']['holdings'][$id][$p['id']] ?? 0;
        $qty = $held && mt_rand(0, 1) ? -mt_rand(1, $held) : ($s['stock']['round']['buyAllowed'][$p['id']] ? mt_rand(0, 10) : 0);
        $orders[$actor] = [$id => $qty];
    }
    closeMarket($s, $orders); settle($s);
    $pv = array_map(fn($p) => $s['stock']['companies'][$p['id']]['pv'] + mt_rand(-1, 6), $s['players']);
    maintain($s, $pv); inventory($s);
    foreach ($s['players'] as $p) {
        $units = array_sum(array_column(array_filter($s['ledger'], fn($l) => $l['player'] === $p['id']), 'amountUnits'));
        eq($p['cashUnits'], $units, 'Libro contable reconcilia sin redondeo');
        check($s['stock']['companies'][$p['id']]['price'] >= 50, 'Cotización respeta piso');
    }
    $firstArchive ??= $s['stock']['history'][0];
    eq($s['stock']['history'][0], $firstArchive, 'Historial anterior inmutable');
    nextRound($s);
}

echo "OK: $checks comprobaciones de reglas, compatibilidad y persistencia.\n";
