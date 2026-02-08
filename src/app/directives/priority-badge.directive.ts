import { Directive, ElementRef, Input, OnChanges, Renderer2 } from '@angular/core';
import { TaskPriority } from '../models/task.model';

@Directive({
    selector: '[appPriorityBadge]', // HTML Element များတွင် Attribute အနေဖြင့် အသုံးပြုရန် Selector
    standalone: true
})
export class PriorityBadgeDirective implements OnChanges {
    // Component မှ ပေးပို့လိုက်သော Priority Level (Low, Medium, High) ကို လက်ခံရယူခြင်း
    @Input('appPriorityBadge') priority: TaskPriority = 'Low';

    constructor(
        private el: ElementRef,    // လက်ရှိ Directive ကပ်ထားသော HTML Element ကို ကိုးကားရန်
        private renderer: Renderer2 // DOM ကို တိုက်ရိုက် (Direct) မထိဘဲ Angular standard အတိုင်း ပြောင်းလဲရန်
    ) { }

    /**
     * Input တန်ဖိုးများ ပြောင်းလဲမှုရှိတိုင်း အလုပ်လုပ်မည့် Lifecycle Hook
     * Task တစ်ခု၏ Priority ကို ပြင်လိုက်လျှင် Badge အရောင်ပါ ချက်ချင်းပြောင်းသွားစေရန် ဖြစ်သည်
     */
    ngOnChanges() {
        const badgeClass = this.getBadgeClass(this.priority);

        // Bootstrap Class များကို Element ထဲသို့ သတ်မှတ်ပေးခြင်း
        // badge, rounded-pill ကဲ့သို့သော အခြေခံ class များနှင့်အတူ dynamic class ကိုပါ ထည့်သွင်းပေးသည်
        this.renderer.setAttribute(
            this.el.nativeElement,
            'class',
            `badge rounded-pill ${badgeClass}`
        );
    }

    /**
     * Utility Method: Priority စာသားအပေါ် မူတည်ပြီး သက်ဆိုင်ရာ CSS Class ကို ရွေးချယ်ပေးခြင်း
     * @param priority - 'High', 'Medium' သို့မဟုတ် 'Low'
     * @returns - Bootstrap အရောင် Class စာသား
     */
    private getBadgeClass(priority: TaskPriority): string {
        switch (priority) {
            case 'High':
                return 'bg-danger'; // အရေးကြီးဆုံးဖြစ်၍ အနီရောင်ပြသည်
            case 'Medium':
                return 'bg-warning text-dark'; // အလယ်အလတ်ဖြစ်၍ အဝါရောင်ပြသည်
            case 'Low':
                return 'bg-success'; // အရေးမကြီးပါက အစိမ်းရောင်ပြသည်
            default:
                return 'bg-secondary'; // သတ်မှတ်မထားပါက မီးခိုးရောင်ပြသည်
        }
    }
}