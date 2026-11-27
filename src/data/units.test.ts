import { describe, expect, it } from 'vitest';
import unitsData from '@/data/units.json';

describe('catálogo gerado a partir dos PDFs em docs/', () => {
  it('contém empreendimentos com unidades válidas', () => {
    expect(unitsData.developments.length).toBeGreaterThan(0);
    unitsData.developments.forEach((development) => {
      expect(development.units.length).toBeGreaterThan(0);
      development.units.forEach((unit) => {
        expect(unit.area).toBeGreaterThan(0);
        expect(unit.totalPrice).toBeGreaterThan(0);
        expect(unit.id.length).toBeGreaterThan(0);
      });
    });
  });

  it('não inventa data de entrega a partir do financiamento previsto', () => {
    unitsData.developments.forEach((development) => {
      expect(development.deliveryDate).toBe('');
    });
  });
});
