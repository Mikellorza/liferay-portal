/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {render, screen} from '@testing-library/react';
import React from 'react';

import SchemaOrgRequiredPropertiesAlert from '../../../src/main/resources/META-INF/resources/js/components/schema_org/SchemaOrgRequiredPropertiesAlert';

describe('SchemaOrgRequiredPropertiesAlert', () => {
	it('names the entries that will not appear as rich results', () => {
		render(<SchemaOrgRequiredPropertiesAlert label="Blog" />);

		expect(
			screen.getByText(
				'without-them-entries-of-x-will-not-appear-as-rich-results',
				{exact: false}
			)
		).toBeInTheDocument();
	});
});
