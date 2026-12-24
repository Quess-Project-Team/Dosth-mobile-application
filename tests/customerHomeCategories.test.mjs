import test from 'node:test';
import assert from 'node:assert/strict';

import { partitionCustomerHomeCategories } from '../src/utils/customerHomeCategories.ts';

const makeCategory = (id, name) => ({
  id,
  name,
  description: `${name} description`,
  startingHourlyRate: 299,
  active: true,
});

test('partitionCustomerHomeCategories handles 0, 1, 2, 3, 4, 5 (with AC & Appliance Repair), and 6+ categories without duplication', () => {
  assert.deepEqual(partitionCustomerHomeCategories([]), {
    heroCategory: null,
    gridCategories: [],
  });

  const cleaning = makeCategory(1, 'Cleaning');
  const handyman = makeCategory(2, 'Handyman');
  const errands = makeCategory(3, 'Errands');
  const emergency = makeCategory(4, 'Emergency Help');
  const acRepair = makeCategory(5, 'AC and Appliance Repair');
  const plumbing = makeCategory(6, 'Plumbing & Electrical');

  assert.equal(partitionCustomerHomeCategories([cleaning]).heroCategory?.id, 1);
  assert.equal(partitionCustomerHomeCategories([cleaning]).gridCategories.length, 0);

  const five = partitionCustomerHomeCategories([
    cleaning,
    handyman,
    errands,
    emergency,
    acRepair,
  ]);
  assert.equal(five.heroCategory?.id, 1);
  assert.deepEqual(
    five.gridCategories.map((c) => c.id),
    [2, 3, 4, 5]
  );

  const six = partitionCustomerHomeCategories([
    cleaning,
    handyman,
    errands,
    emergency,
    acRepair,
    plumbing,
  ]);
  assert.equal(six.heroCategory?.id, 1);
  assert.deepEqual(
    six.gridCategories.map((c) => c.id),
    [2, 3, 4, 5, 6]
  );
});

test('partitionCustomerHomeCategories deduplicates category IDs and handles missing Cleaning or long names', () => {
  const handyman = makeCategory(2, 'Handyman');
  const acRepair = makeCategory(5, 'AC and Appliance Repair');
  const longName = makeCategory(7, 'Deep Kitchen & Bathroom Sanitization Service');

  const result = partitionCustomerHomeCategories([
    handyman,
    acRepair,
    acRepair,
    longName,
  ]);

  assert.equal(result.heroCategory, null);
  assert.deepEqual(
    result.gridCategories.map((c) => c.id),
    [2, 5, 7]
  );
});
