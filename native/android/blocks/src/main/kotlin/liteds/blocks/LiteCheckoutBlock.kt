package liteds.blocks

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import java.util.Locale
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCountryPicker
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LitePhoneInput
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A way to get the order in [LiteCheckoutBlock]. A price of 0 is shown as free. */
public data class LiteDeliveryWay(val id: String, val name: String, val details: String, val price: Double)

/** One line of the order in [LiteCheckoutBlock]. [price] is for all of them together. */
public data class LiteOrderLine(val name: String, val amount: Int, val price: Double)

/** What people filled in on [LiteCheckoutBlock]. Send the card details only to your payment service, and never keep them. */
public class LiteCheckoutDetails(
    public val email: String,
    public val phone: String,
    public val country: String,
    public val name: String,
    public val street: String,
    public val city: String,
    public val postalCode: String,
    public val deliveryId: String,
    public val cardNumber: String,
    public val cardEnd: String,
    public val cardCode: String,
)

/** The words of [LiteCheckoutBlock]. The defaults are an example: replace them with your own. */
public data class LiteCheckoutContent(
    val title: String = "Checkout",
    val back: String = "Back",
    val contact: String = "Contact",
    val email: String = "Email",
    val phone: String = "Phone",
    val phoneHint: String = "Only for questions about the delivery.",
    val address: String = "Delivery address",
    val country: String = "Country",
    val name: String = "Full name",
    val street: String = "Street and number",
    val city: String = "City",
    val postalCode: String = "Postal code",
    val delivery: String = "Delivery",
    val ways: List<LiteDeliveryWay> = listOf(
        LiteDeliveryWay("normal", "Normal", "Monday 4 January", 8.0),
        LiteDeliveryWay("fast", "Fast", "Tomorrow, before 18:00", 16.0),
        LiteDeliveryWay("pickup", "Pick it up", "Today, at the Senayan shop", 0.0),
    ),
    val free: String = "Free",
    val payment: String = "Card",
    val card: String = "Card number",
    val end: String = "End date",
    val endHint: String = "MM / YY",
    val code: String = "Security code",
    val safe: String = "Your card details are encrypted.",
    val pay: (amount: String) -> String = { "Pay $it" },
    val order: String = "Your order",
    val total: String = "Total",
    val items: List<LiteOrderLine> = listOf(LiteOrderLine("Desk lamp", 1, 48.0), LiteOrderLine("Stone mug", 2, 36.0)),
    val money: (Double) -> String = { "$" + String.format(Locale.US, "%,.2f", it) },
    val defaultCountry: String = "ID",
    val suggestedCountries: List<String> = listOf("ID", "SG", "MY"),
    val paid: String = "Thank you for your order",
    val paidText: (email: String) -> String = { "We sent the receipt to $it." },
    val again: String = "Back to the shop",
)

/**
 * Checkout on one page: contact, address, delivery and card, with the full price on the button all the time.
 *
 * @param paidEmail where the receipt went, once the payment went through: it shows the thank you page. Null until then.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteCheckoutBlock(
    paidEmail: String?,
    onPay: (LiteCheckoutDetails) -> Unit,
    onBack: () -> Unit,
    onDone: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteCheckoutContent = LiteCheckoutContent(),
) {
    var email by rememberSaveable { mutableStateOf("") }
    var phone by rememberSaveable { mutableStateOf("") }
    var country by rememberSaveable { mutableStateOf(content.defaultCountry) }
    var name by rememberSaveable { mutableStateOf("") }
    var street by rememberSaveable { mutableStateOf("") }
    var city by rememberSaveable { mutableStateOf("") }
    var postalCode by rememberSaveable { mutableStateOf("") }
    var way by rememberSaveable { mutableStateOf(content.ways.first().id) }
    // Card details stay out of the saved state on purpose.
    var card by remember { mutableStateOf("") }
    var end by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    val delivery = content.ways.first { it.id == way }
    val total = content.money(content.items.sumOf { it.price } + delivery.price)
    val complete = Regex("[^@ ]+@[^@ ]+\\.[^@ ]+").matches(email.trim()) &&
        listOf(name, street, city, postalCode).all { it.isNotBlank() } && card.length >= 12 && end.length == 4 && code.length >= 3

    Scaffold(
        modifier = modifier,
        topBar = {
            if (paidEmail == null) {
                LiteTopAppBar(
                    { Text(content.title) },
                    navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
                )
            }
        },
        bottomBar = {
            if (paidEmail == null) {
                LiteButton(
                    { onPay(LiteCheckoutDetails(email.trim(), phone, country, name, street, city, postalCode, way, card, end, code)) },
                    Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth(),
                    enabled = complete,
                ) { Text(content.pay(total)) }
            }
        },
    ) { padding ->
        if (paidEmail != null) {
            Paid(content, paidEmail, onDone, Modifier.padding(padding))
            return@Scaffold
        }
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            Heading(content.contact)
            Field(email, { email = it }, content.email, keyboard = KeyboardType.Email)
            LitePhoneInput(
                phone, { phone = it }, content.phone, Modifier.fillMaxWidth(), content.defaultCountry,
                suggested = content.suggestedCountries, supportingText = content.phoneHint,
            )
            Heading(content.address)
            LiteCountryPicker(country, { country = it }, content.country, Modifier.fillMaxWidth(), suggested = content.suggestedCountries)
            Field(name, { name = it }, content.name)
            Field(street, { street = it }, content.street)
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                Field(city, { city = it }, content.city, Modifier.weight(1f))
                Field(postalCode, { postalCode = it }, content.postalCode, Modifier.weight(1f))
            }
            Heading(content.delivery)
            Column(Modifier.selectableGroup(), Arrangement.spacedBy(LiteSpace.S2)) {
                content.ways.forEach { Way(it, it.id == way, content) { way = it.id } }
            }
            Heading(content.payment)
            Field(card, { card = digits(it, 19) }, content.card, keyboard = KeyboardType.Number, look = Spaced(4, " "))
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                Field(end, { end = digits(it, 4) }, content.end, Modifier.weight(1f), KeyboardType.Number, Spaced(2, " / "), content.endHint)
                Field(code, { code = digits(it, 4) }, content.code, Modifier.weight(1f), KeyboardType.NumberPassword)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                Icon(LiteBlockIcons.Lock, contentDescription = null, Modifier.size(18.dp), LiteTheme.colors.fgMuted)
                Text(content.safe, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            }
            Heading(content.order)
            content.items.forEach { Line("${it.amount} × ${it.name}", content.money(it.price)) }
            Line(content.delivery, if (delivery.price == 0.0) content.free else content.money(delivery.price))
            LiteHorizontalDivider()
            Line(content.total, total, isTotal = true)
        }
    }
}

@Composable
private fun Heading(text: String) {
    Text(text, Modifier.padding(top = LiteSpace.S3).semantics { heading() }, style = MaterialTheme.typography.titleMedium)
}

@Composable
private fun Field(
    value: String,
    onChange: (String) -> Unit,
    label: String,
    modifier: Modifier = Modifier.fillMaxWidth(),
    keyboard: KeyboardType = KeyboardType.Text,
    look: VisualTransformation = VisualTransformation.None,
    placeholder: String? = null,
) {
    LiteTextField(
        value,
        onChange,
        modifier,
        label = { Text(label) },
        placeholder = placeholder?.let { { Text(it) } },
        singleLine = true,
        visualTransformation = look,
        keyboardOptions = KeyboardOptions(keyboardType = keyboard, imeAction = ImeAction.Next),
    )
}

@Composable
private fun Way(way: LiteDeliveryWay, isChosen: Boolean, content: LiteCheckoutContent, onChoose: () -> Unit) {
    val colors = LiteTheme.colors
    Row(
        Modifier
            .fillMaxWidth()
            .border(1.dp, if (isChosen) colors.link else colors.line, MaterialTheme.shapes.medium)
            .selectable(isChosen, role = Role.RadioButton, onClick = onChoose)
            .padding(LiteSpace.S4),
        Arrangement.spacedBy(LiteSpace.S3),
        Alignment.CenterVertically,
    ) {
        RadioButton(isChosen, null, colors = RadioButtonDefaults.colors(colors.link, colors.fgMuted))
        Column(Modifier.weight(1f)) {
            Text(way.name)
            Text(way.details, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
        }
        Text(if (way.price == 0.0) content.free else content.money(way.price))
    }
}

@Composable
private fun Line(name: String, amount: String, isTotal: Boolean = false) {
    val style = if (isTotal) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyLarge
    Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, Arrangement.SpaceBetween) {
        Text(name, color = if (isTotal) Color.Unspecified else LiteTheme.colors.fgMuted, style = style)
        Text(amount, style = style)
    }
}

@Composable
private fun Paid(content: LiteCheckoutContent, email: String, onDone: () -> Unit, modifier: Modifier) {
    Column(
        modifier.fillMaxSize().padding(LiteSpace.S6).semantics { liveRegion = LiveRegionMode.Polite },
        Arrangement.spacedBy(LiteSpace.S2, Alignment.CenterVertically),
        Alignment.CenterHorizontally,
    ) {
        Icon(LiteBlockIcons.CheckCircle, contentDescription = null, Modifier.size(48.dp), LiteTheme.colors.success)
        Text(content.paid, textAlign = TextAlign.Center, style = MaterialTheme.typography.headlineSmall)
        Text(content.paidText(email), color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
        LiteButton(onDone, Modifier.padding(top = LiteSpace.S3), LiteButtonVariant.Outlined) { Text(content.again) }
    }
}

private fun digits(text: String, max: Int) = text.filter { it in '0'..'9' }.take(max)

/** Shows digits in groups, such as 0000 0000. The value keeps only the digits. */
private class Spaced(private val size: Int, private val space: String) : VisualTransformation {
    override fun filter(text: AnnotatedString): TransformedText {
        val shown = text.text.chunked(size).joinToString(space)
        return TransformedText(
            AnnotatedString(shown),
            object : OffsetMapping {
                override fun originalToTransformed(offset: Int) = if (offset == 0) 0 else offset + (offset - 1) / size * space.length

                override fun transformedToOriginal(offset: Int): Int {
                    val group = size + space.length
                    return minOf(offset / group * size + minOf(offset % group, size), text.length)
                }
            },
        )
    }
}
