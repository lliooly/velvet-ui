import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export function AccordionDemo() {
  return (
    <Accordion defaultValue={["billing"]} className="w-full max-w-md">
      <AccordionItem value="billing">
        <AccordionTrigger>How does seat-based billing work?</AccordionTrigger>
        <AccordionContent>
          You are billed monthly based on active workspace editors. Adding or
          removing team members automatically prorates on your next invoice.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="export">
        <AccordionTrigger>Can we export project and audit data?</AccordionTrigger>
        <AccordionContent>
          Yes. Workspace administrators can export full JSON or CSV snapshots
          of deployments, activity logs, and billing history at any time.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="sso">
        <AccordionTrigger>Do you support SAML SSO and SCIM?</AccordionTrigger>
        <AccordionContent>
          Enterprise workspaces include SAML 2.0 single sign-on, automated user
          provisioning with Okta or Entra ID, and custom audit retention.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
