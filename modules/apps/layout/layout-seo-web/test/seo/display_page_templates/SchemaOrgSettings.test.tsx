/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import SchemaOrgSettings from '../../../src/main/resources/META-INF/resources/js/seo/display_page_templates/SchemaOrgSettings';

const STRUCTURED_DATA = {
	enabled: true,
	structuredDataProperties: [{fieldKey: 'title', name: 'headline'}],
	type: 'Article',
};

describe('SchemaOrgSettings', () => {
	it('enables Schema.org as the content structure does', () => {
		render(<SchemaOrgSettings structuredData={STRUCTURED_DATA} />);

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).toBeChecked();
	});

	it('describes what enabling Schema.org does', () => {
		render(<SchemaOrgSettings structuredData={STRUCTURED_DATA} />);

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).toHaveAccessibleDescription(
			'this-adds-json-ld-to-the-head-of-this-page.-turn-it-off-if-the-page-already-adds-its-own.-the-values-are-kept-for-when-you-turn-it-back-on'
		);
	});

	it('disables Schema.org as the content structure does', () => {
		render(
			<SchemaOrgSettings
				structuredData={{
					...STRUCTURED_DATA,
					enabled: false,
				}}
			/>
		);

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).not.toBeChecked();
	});

	it('disables Schema.org', async () => {
		render(<SchemaOrgSettings structuredData={STRUCTURED_DATA} />);

		const enableSwitch = screen.getByRole('switch', {
			name: 'enable-schema.org',
		});

		await userEvent.click(enableSwitch);

		expect(enableSwitch).not.toBeChecked();
	});
});
