/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */

import '@testing-library/jest-dom';
import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import SchemaOrgSettings from '../../../src/main/resources/META-INF/resources/js/seo/display_page_templates/SchemaOrgSettings';

jest.mock('@liferay/layout-js-components-web', () => ({
	...jest.requireActual('@liferay/layout-js-components-web'),
	confirmSchemaOrgTypeChange: jest.fn(),
}));

const confirmSchemaOrgTypeChange = jest.requireMock(
	'@liferay/layout-js-components-web'
).confirmSchemaOrgTypeChange as jest.Mock;

const FIELDS = [
	{key: 'author', label: 'Author', type: 'text'},
	{key: 'title', label: 'Title', type: 'text'},
	{key: 'eventDate', label: 'Event Date', type: 'date'},
	{key: 'venue', label: 'Venue', type: 'text'},
];

const TYPES = [
	{
		name: 'Article',
		properties: [
			{fieldTypes: ['text'], name: 'alternativeHeadline'},
			{fieldTypes: ['text'], name: 'headline', required: true},
			{fieldTypes: ['text'], name: 'name'},
			{fieldTypes: ['text'], name: 'startDate'},
			{name: 'author', system: true},
		],
	},
	{
		name: 'Event',
		properties: [
			{fieldTypes: ['text'], name: 'name', required: true},
			{fieldTypes: ['date'], name: 'startDate', required: true},
			{
				name: 'location',
				properties: [
					{fieldTypes: ['text'], name: 'name', required: true},
				],
				required: true,
				type: 'Place',
			},
		],
	},
];

const STRUCTURED_DATA = {
	enabled: true,
	structuredDataProperties: [{fieldKey: 'title', name: 'headline'}],
	type: 'Article',
};

type StructuredData = React.ComponentProps<
	typeof SchemaOrgSettings
>['inheritedStructuredData'];

function renderComponent(
	inheritedStructuredData: StructuredData | null = STRUCTURED_DATA,
	structuredData?: StructuredData
) {
	return render(
		<SchemaOrgSettings
			fields={FIELDS}
			inheritedStructuredData={inheritedStructuredData ?? undefined}
			portletNamespace="_portlet_"
			selectedSource={{classNameLabel: 'Blog'}}
			structuredData={structuredData}
			types={TYPES}
		/>
	);
}

function getStructuredDataInput(container: HTMLElement) {
	return container.querySelector(
		'input[name="_portlet_structuredData"]'
	) as HTMLInputElement | null;
}

async function mapField(propertyLabel: RegExp, fieldKey: string) {
	const formGroup = screen
		.getByLabelText(propertyLabel, {selector: 'input'})
		.closest('.form-group') as HTMLElement;

	await userEvent.click(within(formGroup).getByTitle('map[verb]'));

	await userEvent.selectOptions(
		within(formGroup).getByLabelText('field'),
		fieldKey
	);

	await userEvent.click(within(formGroup).getByText('map-content'));
}

async function selectType(name: string) {
	await userEvent.click(screen.getByLabelText('schema.org-type'));
	await userEvent.click(screen.getByRole('option', {name}));
}

describe('SchemaOrgSettings', () => {
	beforeEach(() => {
		confirmSchemaOrgTypeChange.mockReset();
	});

	it('enables Schema.org as the content structure does', () => {
		renderComponent();

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).toBeChecked();
	});

	it('describes what enabling Schema.org does', () => {
		renderComponent();

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).toHaveAccessibleDescription(
			'this-adds-json-ld-to-the-head-of-this-page.-turn-it-off-if-the-page-already-adds-its-own.-the-values-are-kept-for-when-you-turn-it-back-on'
		);
	});

	it('disables Schema.org as the content structure does', () => {
		renderComponent({...STRUCTURED_DATA, enabled: false});

		expect(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		).not.toBeChecked();
	});

	it('disables Schema.org', async () => {
		renderComponent();

		const enableSwitch = screen.getByRole('switch', {
			name: 'enable-schema.org',
		});

		await userEvent.click(enableSwitch);

		expect(enableSwitch).not.toBeChecked();
	});

	it('shows the type of the content structure', () => {
		renderComponent();

		expect(screen.getByLabelText('schema.org-type')).toHaveTextContent(
			'Article'
		);
		expect(
			screen.queryByText('no-markup-is-generated-until-a-type-is-chosen')
		).not.toBeInTheDocument();
	});

	it('generates no markup until a type is chosen', () => {
		renderComponent({...STRUCTURED_DATA, type: ''});

		expect(
			screen.getByText('no-markup-is-generated-until-a-type-is-chosen')
		).toBeInTheDocument();
		expect(screen.queryByText('properties')).not.toBeInTheDocument();
	});

	it('hides the type while Schema.org is disabled', async () => {
		renderComponent();

		await userEvent.click(
			screen.getByRole('switch', {name: 'enable-schema.org'})
		);

		expect(
			screen.queryByLabelText('schema.org-type')
		).not.toBeInTheDocument();
	});

	it('lists the required properties first', () => {
		renderComponent();

		expect(
			screen
				.getAllByRole('textbox')
				.map((input) => input.getAttribute('id'))
		).toEqual([
			'_portlet_schemaOrgMapping--headline--',
			'_portlet_schemaOrgMapping--alternativeHeadline--',
			'_portlet_schemaOrgMapping--name--',
			'_portlet_schemaOrgMapping--startDate--',
			'_portlet_schemaOrgMapping--author--',
		]);
		expect(
			screen.getByLabelText(/^headline/, {selector: 'input'})
		).toHaveAccessibleName('headline required');
	});

	it('shows the fields mapped in the content structure', () => {
		renderComponent();

		expect(
			screen.getByLabelText(/^headline/, {selector: 'input'})
		).toHaveValue('Blog: Title');
		expect(
			screen.getByLabelText(/^alternativeHeadline/, {selector: 'input'})
		).toHaveValue('-- unmapped --');
	});

	it('offers only the fields that fit each property', async () => {
		renderComponent({...STRUCTURED_DATA, type: 'Event'});

		const formGroup = screen
			.getByLabelText(/^startDate/, {selector: 'input'})
			.closest('.form-group') as HTMLElement;

		await userEvent.click(within(formGroup).getByTitle('map[verb]'));

		expect(
			within(within(formGroup).getByLabelText('field'))
				.getAllByRole('option')
				.map((option) => option.textContent)
		).toEqual(['-- unmapped --', 'Event Date']);
	});

	it('lists the properties of the type in their own panel', () => {
		renderComponent();

		expect(
			screen.getByRole('button', {name: 'properties'})
		).toHaveAttribute('aria-expanded', 'true');
	});

	it('shows the field that generates each generated property', () => {
		renderComponent();

		const author = screen.getByLabelText('author');

		expect(author).toHaveAttribute('readonly');
		expect(author).toHaveValue('Blog: Author');
		expect(author).toHaveAccessibleDescription(
			'this-value-is-generated-from-the-author-of-the-entry'
		);
	});

	it('groups the properties of nested types', () => {
		renderComponent({...STRUCTURED_DATA, type: 'Event'});

		const location = screen.getByRole('group', {name: /^location/});

		expect(within(location).getByText('Place')).toBeInTheDocument();
		expect(
			within(location).getByLabelText(/^name/, {selector: 'input'})
		).toHaveAttribute('id', '_portlet_schemaOrgMapping--location.name--');
	});

	it('warns until all required properties are mapped', async () => {
		renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [],
		});

		expect(
			screen.getByText('map-all-required-properties')
		).toBeInTheDocument();

		await mapField(/^headline/, 'title');

		expect(
			screen.queryByText('map-all-required-properties')
		).not.toBeInTheDocument();
	});

	it('marks a required property after closing its mapping without a field', async () => {
		renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [],
		});

		expect(screen.queryByText('mapping-required')).not.toBeInTheDocument();

		const formGroup = screen
			.getByLabelText(/^headline/, {selector: 'input'})
			.closest('.form-group') as HTMLElement;

		const mapButton = within(formGroup).getByTitle('map[verb]');

		await userEvent.click(mapButton);
		await userEvent.click(mapButton);

		expect(
			within(formGroup).getByText('mapping-required')
		).toBeInTheDocument();
		expect(screen.getAllByText('mapping-required').length).toBe(1);

		await mapField(/^headline/, 'title');

		expect(screen.queryByText('mapping-required')).not.toBeInTheDocument();
	});

	it('does not mark optional properties after closing their mapping', async () => {
		renderComponent();

		const mapButton = within(
			screen
				.getByLabelText(/^alternativeHeadline/, {selector: 'input'})
				.closest('.form-group') as HTMLElement
		).getByTitle('map[verb]');

		await userEvent.click(mapButton);
		await userEvent.click(mapButton);

		expect(screen.queryByText('mapping-required')).not.toBeInTheDocument();
	});

	it('sends the structured data with the form', async () => {
		const {container} = renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [
				{fieldKey: 'title', name: 'name'},
				{
					name: 'location',
					structuredDataProperties: [
						{fieldKey: 'venue', name: 'name'},
					],
					type: 'Place',
				},
			],
			type: 'Event',
		});

		await mapField(/^startDate/, 'eventDate');

		expect(JSON.parse(getStructuredDataInput(container)!.value)).toEqual({
			enabled: true,
			structuredDataProperties: [
				{fieldKey: 'title', name: 'name'},
				{
					name: 'location',
					structuredDataProperties: [
						{fieldKey: 'venue', name: 'name'},
					],
					type: 'Place',
				},
				{fieldKey: 'eventDate', name: 'startDate'},
			],
			type: 'Event',
		});
	});

	it('sends nothing until a type is chosen', async () => {
		const {container} = renderComponent({
			...STRUCTURED_DATA,
			type: '',
		});

		await userEvent.click(screen.getByRole('switch'));

		expect(getStructuredDataInput(container)).not.toBeInTheDocument();
	});

	it('is disabled when neither the display page template nor its content structure have settings', () => {
		renderComponent(null);

		expect(screen.getByRole('switch')).not.toBeChecked();
	});

	it('starts from the settings of the display page template when it has its own', () => {
		renderComponent(STRUCTURED_DATA, {
			...STRUCTURED_DATA,
			enabled: false,
		});

		expect(screen.getByRole('switch')).not.toBeChecked();
	});

	it('sends nothing while the settings of the content structure are unchanged', () => {
		const {container} = renderComponent();

		expect(getStructuredDataInput(container)).not.toBeInTheDocument();
	});

	it('sends the settings once they differ from the content structure', async () => {
		const {container} = renderComponent();

		await userEvent.click(screen.getByRole('switch'));

		expect(JSON.parse(getStructuredDataInput(container)!.value)).toEqual({
			...STRUCTURED_DATA,
			enabled: false,
		});
	});

	it('sends nothing after mapping the same fields of the content structure again', async () => {
		const {container} = renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [
				{fieldKey: 'title', name: 'headline'},
				{fieldKey: 'venue', name: 'name'},
			],
		});

		await mapField(/^headline/, 'unmapped');

		await userEvent.selectOptions(screen.getByLabelText('field'), 'title');
		await userEvent.click(screen.getByText('map-content'));

		expect(getStructuredDataInput(container)).not.toBeInTheDocument();
	});

	it('sends its own settings even when they are unchanged', () => {
		const {container} = renderComponent(null, STRUCTURED_DATA);

		expect(JSON.parse(getStructuredDataInput(container)!.value)).toEqual(
			STRUCTURED_DATA
		);
	});

	it('changes the type without asking when nothing is mapped', async () => {
		renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [],
		});

		await selectType('Event');

		expect(confirmSchemaOrgTypeChange).not.toHaveBeenCalled();
		expect(screen.getByLabelText('schema.org-type')).toHaveTextContent(
			'Event'
		);
	});

	it('ignores the mappings of properties the type lacks or whose field does not fit', async () => {
		renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [
				{fieldKey: 'eventDate', name: 'name'},
				{fieldKey: 'title', name: 'unknownProperty'},
			],
		});

		expect(screen.getByLabelText(/^name/, {selector: 'input'})).toHaveValue(
			'-- unmapped --'
		);

		await selectType('Event');

		expect(confirmSchemaOrgTypeChange).not.toHaveBeenCalled();
	});

	it('keeps the compatible mappings when the type change is confirmed', async () => {
		confirmSchemaOrgTypeChange.mockResolvedValue(true);

		renderComponent({
			...STRUCTURED_DATA,
			structuredDataProperties: [
				{fieldKey: 'eventDate', name: 'startDate'},
				{fieldKey: 'venue', name: 'name'},
			],
			type: 'Event',
		});

		await selectType('Article');

		expect(confirmSchemaOrgTypeChange).toHaveBeenCalled();
		expect(screen.getByLabelText('schema.org-type')).toHaveTextContent(
			'Article'
		);
		expect(screen.getByLabelText(/^name/, {selector: 'input'})).toHaveValue(
			'Blog: Venue'
		);
		expect(
			screen.getByLabelText(/^startDate/, {selector: 'input'})
		).toHaveValue('-- unmapped --');
	});

	it('keeps the type and its mappings when the type change is canceled', async () => {
		confirmSchemaOrgTypeChange.mockResolvedValue(false);

		renderComponent();

		await selectType('Event');

		expect(screen.getByLabelText('schema.org-type')).toHaveTextContent(
			'Article'
		);
		expect(
			screen.getByLabelText(/^headline/, {selector: 'input'})
		).toHaveValue('Blog: Title');
	});
});
