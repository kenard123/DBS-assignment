--
-- PostgreSQL database dump
--

-- Dumped from database version 16.8
-- Dumped by pg_dump version 16.8

-- Started on 2025-07-04 14:22:49

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 246 (class 1255 OID 25830)
-- Name: create_comment(integer, integer, text, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_comment(IN p_reviewid integer, IN p_memberid integer, IN p_commenttext text, IN p_parent_comment_id integer DEFAULT NULL::integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Check if the review is the owner create
    IF EXISTS (SELECT * FROM review WHERE member_id = p_memberId AND id = p_reviewId) THEN
        RAISE EXCEPTION 'Author cannot create the comment';
    END IF;
    
    -- If this is a reply, validate the parent comment exists and belongs to the same review
    IF p_parent_comment_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM comment 
            WHERE id = p_parent_comment_id 
            AND review_id = p_reviewId
        ) THEN
            RAISE EXCEPTION 'Parent comment does not exist or belongs to a different review';
        END IF;
    END IF;
    
    -- Insert the new comment
    INSERT INTO comment (review_id, member_id, comment_text, parent_comment_id) 
    VALUES (p_reviewId, p_memberId, p_commentText, p_parent_comment_id);
END;
$$;


--
-- TOC entry 247 (class 1255 OID 25607)
-- Name: create_review(integer, integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.create_review(IN p_memberid integer, IN p_productid integer, IN p_rating integer, IN p_reviewtext text)
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- Check if the review already exists
    IF EXISTS (
        SELECT 1 FROM review 
        WHERE member_id = p_memberId 
        AND product_id = p_productId
    ) THEN
        RAISE EXCEPTION 'Your review for product % already exists', p_productId;
    END IF;

    -- Check if the member has purchased the product (completed order)
    IF NOT EXISTS (
        SELECT 1 
        FROM sale_order s
        JOIN sale_order_item soi ON s.id = soi.sale_order_id
        WHERE s.member_id = p_memberId
          AND soi.product_id = p_productId
          AND s.status = 'COMPLETED'
    ) THEN
        RAISE EXCEPTION 'You can only review a product you have purchased (COMPLETED order required)';
    END IF;

    INSERT INTO review (member_id, product_id, rating, review_text) 
    VALUES (p_memberId, p_productId, p_rating, p_reviewText);
END;
$$;


--
-- TOC entry 233 (class 1255 OID 25633)
-- Name: delete_comment(integer, integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_comment(IN p_id integer, IN p_memberid integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
-- Check if the review not exists
IF NOT EXISTS (
SELECT * FROM comment WHERE id = p_id and member_id = p_memberId) 
THEN
RAISE EXCEPTION 'Only Author of this comment can delete';
END IF;
-- delete the review
delete from comment where id = p_id and member_id = p_memberId;
END;
$$;


--
-- TOC entry 232 (class 1255 OID 25603)
-- Name: delete_review(integer); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.delete_review(IN p_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
-- Check if the review not exists
IF NOT EXISTS (
SELECT * FROM review WHERE id = p_id) 
THEN
RAISE EXCEPTION 'Review % not exists', p_id;
END IF;
-- delete the review
delete from review where p_id = id;
END;
$$;


--
-- TOC entry 238 (class 1255 OID 25834)
-- Name: get_comments_by_review(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_comments_by_review(p_review_id integer) RETURNS TABLE(id integer, review_id integer, commenttext text, lastcreateddate timestamp without time zone, username character varying, parent_comment_id integer)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.review_id,
        c.comment_text,
        c.created_at,
        m.username,
        c.parent_comment_id
    FROM 
        comment c
    JOIN 
        member m ON c.member_id = m.id
    WHERE 
        c.review_id = p_review_id
    ORDER BY 
        c.created_at DESC;
END;
$$;


--
-- TOC entry 229 (class 1255 OID 25832)
-- Name: get_reviews_by_member(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_reviews_by_member(p_member_id integer) RETURNS TABLE(id integer, productname character varying, rating integer, reviewtext text, lastupdateddate timestamp without time zone)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id,
        p.name,
        r.rating,
        r.review_text,
        r.updated_at
    FROM 
        review r
    JOIN 
        product p ON r.product_id = p.id
    WHERE 
        r.member_id = p_member_id
    ORDER BY 
        r.updated_at DESC;
END;
$$;


--
-- TOC entry 230 (class 1255 OID 25833)
-- Name: get_reviews_by_product(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_reviews_by_product(p_product_id integer) RETURNS TABLE(id integer, rating integer, reviewtext text, lastupdateddate timestamp without time zone, username character varying)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id,
        r.rating,
        r.review_text,
        r.updated_at,
        m.username
    FROM 
        review r
    JOIN 
        member m ON r.member_id = m.id
    WHERE 
        r.product_id = p_product_id
    ORDER BY 
        r.updated_at DESC;
END;
$$;


--
-- TOC entry 248 (class 1255 OID 26454)
-- Name: get_sale_order_summary(character varying, numeric, numeric, date, date); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_sale_order_summary(p_gender character varying, p_min_total_spending numeric, p_min_member_total_spending numeric, p_start_date date DEFAULT NULL::date, p_end_date date DEFAULT NULL::date) RETURNS TABLE("Age Group" text, "Total Spending" numeric, "No. of Members" bigint, "Total Orders" bigint, "Total Products Bought" bigint)
    LANGUAGE plpgsql
    AS $$
BEGIN
    RETURN QUERY
    SELECT
        CASE
            WHEN age BETWEEN 0 AND 9 THEN '0-9'
            WHEN age BETWEEN 10 AND 19 THEN '10-19'
            WHEN age BETWEEN 20 AND 29 THEN '20-29'
            WHEN age BETWEEN 30 AND 39 THEN '30-39'
            WHEN age BETWEEN 40 AND 49 THEN '40-49'
            WHEN age BETWEEN 50 AND 59 THEN '50-59'
            WHEN age BETWEEN 60 AND 69 THEN '60-69'
            WHEN age BETWEEN 70 AND 79 THEN '70-79'
            WHEN age BETWEEN 80 AND 89 THEN '80-89'
            WHEN age BETWEEN 90 AND 99 THEN '90-99'
            ELSE '100+'
        END AS "Age Group",
        SUM(total_spending) AS "Total Spending",
        COUNT(DISTINCT member_id) AS "No. of Members",
        SUM(order_count)::bigint AS "Total Orders",
        SUM(total_quantity)::bigint AS "Total Products Bought"
    FROM (
        SELECT
            EXTRACT(YEAR FROM NOW()) - EXTRACT(YEAR FROM m.dob) AS age,
            SUM(p.unit_price * soi.quantity) AS total_spending,
            SUM(soi.quantity) AS total_quantity,
            COUNT(DISTINCT so.id) AS order_count,
            m.id AS member_id
        FROM
            member m
        JOIN sale_order so ON m.id = so.member_id
        JOIN sale_order_item soi ON so.id = soi.sale_order_id
        JOIN product p ON soi.product_id = p.id
        WHERE
            m.gender = p_gender
            AND (p.unit_price * soi.quantity) >= p_min_total_spending
            AND so.status = 'COMPLETED'
            AND (p_start_date IS NULL OR so.order_datetime >= p_start_date)
            AND (p_end_date IS NULL OR so.order_datetime <= p_end_date)
        GROUP BY m.id, m.dob
    ) sub
    GROUP BY "Age Group"
    HAVING SUM(total_spending) >= p_min_member_total_spending
    ORDER BY "Age Group";
END;
$$;


--
-- TOC entry 231 (class 1255 OID 25605)
-- Name: update_review(integer, integer, text); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.update_review(IN p_id integer, IN p_rating integer, IN p_reviewtext text)
    LANGUAGE plpgsql
    AS $$
BEGIN
-- Check if the review not exists
IF NOT EXISTS (SELECT 1 FROM review WHERE id = p_id) THEN
RAISE EXCEPTION 'Review % not exists', p_id;
END IF;
-- Update the review
UPDATE review SET rating = p_rating, review_text = p_reviewText WHERE id = p_id;
END;
$$;


--
-- TOC entry 228 (class 1259 OID 25609)
-- Name: comment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comment (
    id integer NOT NULL,
    review_id integer NOT NULL,
    member_id integer NOT NULL,
    comment_text text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    parent_comment_id integer
);


--
-- TOC entry 227 (class 1259 OID 25608)
-- Name: comment_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.comment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4962 (class 0 OID 0)
-- Dependencies: 227
-- Name: comment_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.comment_id_seq OWNED BY public.comment.id;


--
-- TOC entry 215 (class 1259 OID 16723)
-- Name: member; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(50) NOT NULL,
    dob date NOT NULL,
    password character varying(255) NOT NULL,
    role integer NOT NULL,
    gender character(1) NOT NULL
);


--
-- TOC entry 216 (class 1259 OID 16726)
-- Name: member_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4963 (class 0 OID 0)
-- Dependencies: 216
-- Name: member_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_id_seq OWNED BY public.member.id;


--
-- TOC entry 217 (class 1259 OID 16727)
-- Name: member_role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.member_role (
    id integer NOT NULL,
    name character varying(25)
);


--
-- TOC entry 218 (class 1259 OID 16730)
-- Name: member_role_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.member_role_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4964 (class 0 OID 0)
-- Dependencies: 218
-- Name: member_role_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.member_role_id_seq OWNED BY public.member_role.id;


--
-- TOC entry 219 (class 1259 OID 16731)
-- Name: product; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product (
    id integer NOT NULL,
    name character varying(255),
    description text,
    unit_price numeric NOT NULL,
    stock_quantity numeric DEFAULT 0 NOT NULL,
    country character varying(100),
    product_type character varying(50),
    image_url character varying(255) DEFAULT '/images/product.png'::character varying,
    manufactured_on timestamp without time zone
);


--
-- TOC entry 220 (class 1259 OID 16738)
-- Name: product_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4965 (class 0 OID 0)
-- Dependencies: 220
-- Name: product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_id_seq OWNED BY public.product.id;


--
-- TOC entry 226 (class 1259 OID 25577)
-- Name: review; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.review (
    id integer NOT NULL,
    member_id integer NOT NULL,
    product_id integer NOT NULL,
    rating integer,
    review_text text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT review_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


--
-- TOC entry 225 (class 1259 OID 25576)
-- Name: review_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.review_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4966 (class 0 OID 0)
-- Dependencies: 225
-- Name: review_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.review_id_seq OWNED BY public.review.id;


--
-- TOC entry 221 (class 1259 OID 16739)
-- Name: sale_order; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order (
    id integer NOT NULL,
    member_id integer,
    order_datetime timestamp without time zone NOT NULL,
    status character varying(10)
);


--
-- TOC entry 222 (class 1259 OID 16742)
-- Name: sale_order_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4967 (class 0 OID 0)
-- Dependencies: 222
-- Name: sale_order_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_id_seq OWNED BY public.sale_order.id;


--
-- TOC entry 223 (class 1259 OID 16743)
-- Name: sale_order_item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sale_order_item (
    id integer NOT NULL,
    sale_order_id integer NOT NULL,
    product_id integer NOT NULL,
    quantity numeric NOT NULL
);


--
-- TOC entry 224 (class 1259 OID 16748)
-- Name: sale_order_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sale_order_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- TOC entry 4968 (class 0 OID 0)
-- Dependencies: 224
-- Name: sale_order_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sale_order_item_id_seq OWNED BY public.sale_order_item.id;


--
-- TOC entry 4784 (class 2604 OID 25612)
-- Name: comment id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment ALTER COLUMN id SET DEFAULT nextval('public.comment_id_seq'::regclass);


--
-- TOC entry 4774 (class 2604 OID 16749)
-- Name: member id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member ALTER COLUMN id SET DEFAULT nextval('public.member_id_seq'::regclass);


--
-- TOC entry 4775 (class 2604 OID 16750)
-- Name: member_role id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role ALTER COLUMN id SET DEFAULT nextval('public.member_role_id_seq'::regclass);


--
-- TOC entry 4776 (class 2604 OID 16751)
-- Name: product id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq'::regclass);


--
-- TOC entry 4781 (class 2604 OID 25580)
-- Name: review id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review ALTER COLUMN id SET DEFAULT nextval('public.review_id_seq'::regclass);


--
-- TOC entry 4779 (class 2604 OID 16752)
-- Name: sale_order id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order ALTER COLUMN id SET DEFAULT nextval('public.sale_order_id_seq'::regclass);


--
-- TOC entry 4780 (class 2604 OID 16753)
-- Name: sale_order_item id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item ALTER COLUMN id SET DEFAULT nextval('public.sale_order_item_id_seq'::regclass);


--
-- TOC entry 4804 (class 2606 OID 25617)
-- Name: comment comment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT comment_pkey PRIMARY KEY (id);


--
-- TOC entry 4788 (class 2606 OID 16755)
-- Name: member member_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_email_key UNIQUE (email);


--
-- TOC entry 4790 (class 2606 OID 16757)
-- Name: member member_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_pkey PRIMARY KEY (id);


--
-- TOC entry 4794 (class 2606 OID 16759)
-- Name: member_role member_role_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member_role
    ADD CONSTRAINT member_role_pkey PRIMARY KEY (id);


--
-- TOC entry 4792 (class 2606 OID 16761)
-- Name: member member_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT member_username_key UNIQUE (username);


--
-- TOC entry 4796 (class 2606 OID 16763)
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (id);


--
-- TOC entry 4802 (class 2606 OID 25587)
-- Name: review review_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_pkey PRIMARY KEY (id);


--
-- TOC entry 4800 (class 2606 OID 16765)
-- Name: sale_order_item sale_order_item_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT sale_order_item_pkey PRIMARY KEY (id);


--
-- TOC entry 4798 (class 2606 OID 16767)
-- Name: sale_order sale_order_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT sale_order_pkey PRIMARY KEY (id);


--
-- TOC entry 4811 (class 2606 OID 25623)
-- Name: comment fk_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_member FOREIGN KEY (member_id) REFERENCES public.member(id) ON DELETE CASCADE;


--
-- TOC entry 4805 (class 2606 OID 16768)
-- Name: member fk_member_role_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.member
    ADD CONSTRAINT fk_member_role_id FOREIGN KEY (role) REFERENCES public.member_role(id);


--
-- TOC entry 4812 (class 2606 OID 25825)
-- Name: comment fk_parent_comment; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_parent_comment FOREIGN KEY (parent_comment_id) REFERENCES public.comment(id) ON DELETE CASCADE;


--
-- TOC entry 4813 (class 2606 OID 25618)
-- Name: comment fk_review; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comment
    ADD CONSTRAINT fk_review FOREIGN KEY (review_id) REFERENCES public.review(id) ON DELETE CASCADE;


--
-- TOC entry 4807 (class 2606 OID 16773)
-- Name: sale_order_item fk_sale_order_item_product; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_product FOREIGN KEY (product_id) REFERENCES public.product(id);


--
-- TOC entry 4808 (class 2606 OID 16778)
-- Name: sale_order_item fk_sale_order_item_sale_order; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order_item
    ADD CONSTRAINT fk_sale_order_item_sale_order FOREIGN KEY (sale_order_id) REFERENCES public.sale_order(id);


--
-- TOC entry 4806 (class 2606 OID 16783)
-- Name: sale_order fk_sale_order_member; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sale_order
    ADD CONSTRAINT fk_sale_order_member FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4809 (class 2606 OID 25588)
-- Name: review review_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.member(id);


--
-- TOC entry 4810 (class 2606 OID 25593)
-- Name: review review_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.review
    ADD CONSTRAINT review_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.product(id);


-- Completed on 2025-07-04 14:22:49

--
-- PostgreSQL database dump complete
--

