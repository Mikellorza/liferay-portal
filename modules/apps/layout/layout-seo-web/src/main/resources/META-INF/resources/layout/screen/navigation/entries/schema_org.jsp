<%--
/**
 * SPDX-FileCopyrightText: (c) 2026 Liferay, Inc. https://liferay.com
 * SPDX-License-Identifier: LGPL-2.1-or-later OR LicenseRef-Liferay-DXP-EULA-2.0.0-2023-06
 */
--%>

<%@ include file="/init.jsp" %>

<%
LayoutsSEODisplayContext layoutsSEODisplayContext = (LayoutsSEODisplayContext)request.getAttribute(LayoutSEOWebKeys.LAYOUT_PAGE_LAYOUT_SEO_DISPLAY_CONTEXT);
%>

<liferay-util:html-top>
	<aui:link hashedFile="<%= true %>" href="layout-seo-web/css/main.css" rel="stylesheet" type="text/css" />
</liferay-util:html-top>

<h2 class="mb-4 text-7"><liferay-ui:message key="schema.org" /></h2>

<clay:sheet
	cssClass="ml-0"
>
	<clay:sheet-section>
		<h3 class="mb-4"><liferay-ui:message key="settings" /></h3>

		<p class="text-secondary">
			<liferay-ui:message key="these-settings-describe-this-page-to-search-engines-with-schema.org-markup.-by-default,-the-properties-use-the-same-content-as-the-meta-tags.-pick-one-of-the-pages-custom-fields-or-a-custom-value-to-provide-different-content" />
		</p>

		<div>
			<react:component
				module="{SchemaOrgSettings} from layout-seo-web"
				props="<%= layoutsSEODisplayContext.getSchemaOrgData() %>"
				servletContext="<%= application %>"
			/>
		</div>
	</clay:sheet-section>
</clay:sheet>