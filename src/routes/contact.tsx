import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AreaField, SelectField, TextField, useForm } from "@/components/portal/forms";
import { Container, PageHero, PublicLayout } from "@/components/portal/site";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { addEnquiry } from "@/lib/admin-actions";
import { seo } from "@/lib/seo";
import { isEmail } from "@/lib/validation";

export const Route = createFileRoute("/contact")({
  head: () => seo("Contact & Help", "Contact the CSR Connected Portal help desk, report an issue or read answers to common questions."),
  component: Contact,
});

const FAQ = [
  ["Does the portal handle CSR funds?", "No. The portal only helps partners coordinate and track. Funds are never processed, received, held, transferred or disbursed here."],
  ["Is portal verification a government certificate?", "No. It is an internal review of submitted documents by the portal team and is not a government certification."],
  ["Does applying guarantee selection?", "No. Companies decide on proposals and institutes decide on course applications through their own processes."],
  ["What documents do students need?", "None in this demonstration. The portal does not collect Aadhaar numbers, biometrics or identity documents from students."],
];

const SUBJECTS = ["General question", "Help with registration", "Report an issue with a listing", "Feedback"];
const EMPTY = { name: "", email: "", subject: "", message: "" };

function Contact() {
  const form = useForm(EMPTY);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const extra = form.values.email && !isEmail(form.values.email) ? { email: "Enter a valid email address." } : {};
    if (!form.validate({ name: "Name", email: "Email", subject: "Subject", message: "Message" }, extra)) return;
    setBusy(true);
    window.setTimeout(() => {
      addEnquiry(form.values);
      setBusy(false); setSent(true); form.setValues(EMPTY);
      toast.success("Your message has been recorded.");
    }, 500);
  };
  return (
    <PublicLayout>
      <PageHero eyebrow="Contact and help" title="We are here to help" text="Ask a question, get help with registration or report a concern about a listing." />
      <Container className="grid gap-8 py-14 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8">
          <section className="panel p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Send us a message</h2>
            {sent ? (
              <div className="mt-6 rounded-xl bg-success-soft p-5 text-success-ink">
                <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="size-5" /> Message received</p>
                <p className="mt-1 text-sm">This is a demonstration, so no email is sent. Your query is saved for the portal administrator to see.</p>
                <Button variant="outline" className="mt-4 rounded-full" onClick={() => setSent(false)}>Send another message</Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
                <TextField form={form} name="name" label="Your name" required autoComplete="name" />
                <TextField form={form} name="email" label="Email" type="email" required autoComplete="email" />
                <SelectField form={form} name="subject" label="Subject" required options={SUBJECTS} className="sm:col-span-2" />
                <AreaField form={form} name="message" label="Message" required rows={5} className="sm:col-span-2" hint="Please do not include identity numbers or other sensitive personal details." />
                <div className="sm:col-span-2"><Button type="submit" disabled={busy} className="h-11 rounded-full px-7">{busy ? "Sending…" : "Send Message"}</Button></div>
              </form>
            )}
          </section>
          <section className="panel p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Common questions</h2>
            <Accordion type="single" collapsible className="mt-4">
              {FAQ.map(([q, a]) => (
                <AccordionItem key={q} value={q ?? ""}><AccordionTrigger className="text-left text-[15px]">{q}</AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">{a}</AccordionContent></AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>
        <aside className="panel h-fit space-y-5 p-6">
          <h2 className="text-lg font-semibold">Help desk</h2>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0" /> Portal Help Desk, Jalgaon, Maharashtra (sample address)</li>
            <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0" /> 0257-000-0000 (sample)</li>
            <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0" /> help@csrconnected.example</li>
            <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0" /> Monday to Friday, 10:00–17:00 (sample)</li>
          </ul>
          <p className="rounded-xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground">Contact details shown are placeholders for the demonstration.</p>
        </aside>
      </Container>
    </PublicLayout>
  );
}
