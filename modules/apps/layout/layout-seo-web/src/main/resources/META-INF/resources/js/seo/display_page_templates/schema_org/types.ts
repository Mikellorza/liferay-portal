/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

export type Field = {
	key: string;
	label: string;
	type: string;
};

export type Mappings = Record<string, string>;

export type SelectedSource = {
	classNameLabel?: string;
	classTypeLabel?: string;
};
