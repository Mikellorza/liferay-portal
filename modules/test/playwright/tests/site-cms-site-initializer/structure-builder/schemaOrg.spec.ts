/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import {Page, expect, mergeTests} from '@playwright/test';

import {dataApiHelpersTest} from '../../../fixtures/dataApiHelpersTest';
import {featureFlagsTest} from '../../../fixtures/featureFlagsTest';
import {loginTest} from '../../../fixtures/loginTest';
import {getRandomInt} from '../../../utils/getRandomInt';
import {structureBuilderPagesTest} from './fixtures/structureBuilderPagesTest';

const test = mergeTests(
	dataApiHelpersTest,
	featureFlagsTest({
		'LPD-114736': {enabled: true},
	}),
	loginTest(),
	structureBuilderPagesTest
);

function getEnableSwitch(page: Page) {
	return page.getByRole('switch', {name: 'Enable Schema.org'});
}

async function openSchemaOrgTab(page: Page) {
	await page.getByRole('tab', {name: 'Schema.org'}).click();

	await expect(getEnableSwitch(page)).toBeVisible();
}

test(
	'Schema.org is disabled by default and keeps its type when it is disabled and enabled again',
	{tag: ['@LPD-122269']},
	async ({page, structureBuilderPage}) => {
		const structureLabel = `Structure${getRandomInt()}`;

		await structureBuilderPage.createStructureFromData({
			label: structureLabel,
			page: structureBuilderPage,
			publish: false,
		});

		await openSchemaOrgTab(page);

		await expect(getEnableSwitch(page)).not.toBeChecked();
		await expect(page.getByLabel('Schema.org Type')).toBeHidden();

		await getEnableSwitch(page).click();

		await page.getByLabel('Schema.org Type').click();
		await page.getByRole('option', {name: 'Event'}).click();

		const structureId = await structureBuilderPage.publishStructure();

		await structureBuilderPage.editStructure(structureId);

		await openSchemaOrgTab(page);

		await expect(getEnableSwitch(page)).toBeChecked();
		await expect(page.getByLabel('Schema.org Type')).toHaveText('Event');

		await getEnableSwitch(page).click();

		await expect(page.getByLabel('Schema.org Type')).toBeHidden();

		await structureBuilderPage.publishStructure();

		await structureBuilderPage.editStructure(structureId);

		await openSchemaOrgTab(page);

		await expect(getEnableSwitch(page)).not.toBeChecked();
		await expect(page.getByLabel('Schema.org Type')).toBeHidden();

		await getEnableSwitch(page).click();

		await expect(page.getByLabel('Schema.org Type')).toHaveText('Event');
	}
);
